import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Company, Dividend, Holding } from '../types';
import { companies as localCompanies } from '../data/companies';
import { dividends as localDividends } from '../data/dividends';
import { fetchCompanies, fetchDividends } from '../lib/supabaseApi';
import { fetchBvbPrices, PriceMap } from '../lib/bvbPrices';

const CACHE_KEY = '@dividend_tracker/market_cache';
const PRICES_CACHE_KEY = '@dividend_tracker/prices_cache';
/** Auto-refresh interval: every 15 minutes (Yahoo feed is ~15 min delayed). */
const REFRESH_INTERVAL_MS = 15 * 60 * 1000;

/**
 * BVB trading hours: Monday–Friday, ~10:00–18:00 Europe/Bucharest
 * (continuous session 10:00–17:55 + closing auction). Outside this window,
 * prices don't move — skip the API call and keep the cached value frozen.
 */
const isBvbOpen = (now: Date = new Date()): boolean => {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Bucharest',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    if (weekday === 'Sat' || weekday === 'Sun') return false;
    const minutes = hour * 60 + minute;
    return minutes >= 10 * 60 && minutes <= 18 * 60;
  } catch {
    // If Intl fails for any reason, don't block refreshes.
    return true;
  }
};

type MarketDataContextType = {
  companies: Company[];
  dividends: Dividend[];
  hydrated: boolean;
  getDividendFor: (symbol: string) => Dividend | undefined;
  yearlyDividend: (h: Holding) => number;
  totalYearlyDividend: (portfolio: Holding[]) => number;
  nextDividend: (portfolio: Holding[]) => Dividend | null;
  // Price tracking
  prices: PriceMap;
  pricesUpdatedAt: string | null;
  pricesLoading: boolean;
  getPriceFor: (symbol: string) => number | undefined;
  portfolioValue: (h: Holding) => number | null;
  totalPortfolioValue: (portfolio: Holding[]) => number;
  refreshPrices: (symbols: string[]) => Promise<void>;
};

const MarketDataContext = createContext<MarketDataContextType | undefined>(undefined);

export const MarketDataProvider = ({ children }: { children: ReactNode }) => {
  const [companies, setCompanies] = useState<Company[]>(localCompanies);
  const [dividends, setDividends] = useState<Dividend[]>(localDividends);
  const [hydrated, setHydrated] = useState(false);

  const [prices, setPrices] = useState<PriceMap>({});
  const [pricesUpdatedAt, setPricesUpdatedAt] = useState<string | null>(null);
  const [pricesLoading, setPricesLoading] = useState(false);
  // Refs to avoid re-creating callbacks when prices/updatedAt change.
  const pricesRef = useRef<PriceMap>({});
  const inflightRef = useRef(false);

  useEffect(() => {
    pricesRef.current = prices;
  }, [prices]);

  useEffect(() => {
    (async () => {
      // Companies + dividends (existing logic)
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.companies) && parsed.companies.length) {
            setCompanies(parsed.companies);
          }
          if (Array.isArray(parsed.dividends) && parsed.dividends.length) {
            setDividends(parsed.dividends);
          }
        }
      } catch {}

      // Cached prices — show stale prices instantly on app open.
      try {
        const rawP = await AsyncStorage.getItem(PRICES_CACHE_KEY);
        if (rawP) {
          const parsed = JSON.parse(rawP);
          if (parsed?.prices && typeof parsed.prices === 'object') {
            setPrices(parsed.prices);
            pricesRef.current = parsed.prices;
          }
          if (typeof parsed?.updatedAt === 'string') {
            setPricesUpdatedAt(parsed.updatedAt);
          }
        }
      } catch {}

      try {
        const [c, d] = await Promise.all([fetchCompanies(), fetchDividends()]);
        if (c.length) setCompanies(c);
        if (d.length) setDividends(d);
        AsyncStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ companies: c, dividends: d })
        ).catch(() => {});
      } catch (err) {
        if (__DEV__) console.warn('[market] fetch failed, using cached/local:', err);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  const dividendMap = useMemo(() => {
    const m = new Map<string, Dividend>();
    dividends.forEach((d) => m.set(d.symbol, d));
    return m;
  }, [dividends]);

  const getDividendFor = useCallback(
    (symbol: string) => dividendMap.get(symbol),
    [dividendMap]
  );

  const yearlyDividend = useCallback(
    (h: Holding) => {
      const d = dividendMap.get(h.symbol);
      return d ? h.shares * d.dividendPerShare : 0;
    },
    [dividendMap]
  );

  const totalYearlyDividend = useCallback(
    (portfolio: Holding[]) =>
      portfolio.reduce((sum, h) => sum + yearlyDividend(h), 0),
    [yearlyDividend]
  );

  const nextDividend = useCallback(
    (portfolio: Holding[]): Dividend | null => {
      const today = new Date().toISOString().slice(0, 10);
      const upcoming = portfolio
        .map((h) => dividendMap.get(h.symbol))
        .filter((d): d is Dividend => !!d && d.paymentDate >= today)
        .sort((a, b) => a.paymentDate.localeCompare(b.paymentDate));
      return upcoming[0] ?? null;
    },
    [dividendMap]
  );

  const getPriceFor = useCallback(
    (symbol: string) => prices[symbol],
    [prices]
  );

  const portfolioValue = useCallback(
    (h: Holding): number | null => {
      const p = prices[h.symbol];
      return typeof p === 'number' ? h.shares * p : null;
    },
    [prices]
  );

  const totalPortfolioValue = useCallback(
    (portfolio: Holding[]) =>
      portfolio.reduce((sum, h) => {
        const p = prices[h.symbol];
        return sum + (typeof p === 'number' ? h.shares * p : 0);
      }, 0),
    [prices]
  );

  const refreshPrices = useCallback(async (symbols: string[]) => {
    if (!symbols.length) return;
    if (inflightRef.current) return; // coalesce: ignore overlapping refreshes
    // Outside BVB trading hours prices are frozen — skip the network call
    // and keep the cached value. The user explicitly does not want API
    // traffic when the market is closed.
    if (!isBvbOpen()) {
      if (__DEV__) console.log('[market] BVB closed — skipping price refresh');
      return;
    }
    inflightRef.current = true;
    setPricesLoading(true);
    try {
      const fresh = await fetchBvbPrices(symbols);
      if (Object.keys(fresh).length === 0) return;
      const merged = { ...pricesRef.current, ...fresh };
      const now = new Date().toISOString();
      pricesRef.current = merged;
      setPrices(merged);
      setPricesUpdatedAt(now);
      AsyncStorage.setItem(
        PRICES_CACHE_KEY,
        JSON.stringify({ prices: merged, updatedAt: now })
      ).catch(() => {});
    } finally {
      inflightRef.current = false;
      setPricesLoading(false);
    }
  }, []);

  const value = useMemo<MarketDataContextType>(
    () => ({
      companies,
      dividends,
      hydrated,
      getDividendFor,
      yearlyDividend,
      totalYearlyDividend,
      nextDividend,
      prices,
      pricesUpdatedAt,
      pricesLoading,
      getPriceFor,
      portfolioValue,
      totalPortfolioValue,
      refreshPrices,
    }),
    [
      companies,
      dividends,
      hydrated,
      getDividendFor,
      yearlyDividend,
      totalYearlyDividend,
      nextDividend,
      prices,
      pricesUpdatedAt,
      pricesLoading,
      getPriceFor,
      portfolioValue,
      totalPortfolioValue,
      refreshPrices,
    ]
  );

  return (
    <MarketDataContext.Provider value={value}>{children}</MarketDataContext.Provider>
  );
};

export const useMarketData = (): MarketDataContextType => {
  const ctx = useContext(MarketDataContext);
  if (!ctx) throw new Error('useMarketData must be used within MarketDataProvider');
  return ctx;
};

/**
 * Convenience hook: any screen that calls this will trigger a price refresh
 * for the given symbols and keep them fresh on a 60-minute cadence. Safe to
 * call from multiple screens — overlapping refreshes coalesce inside
 * `refreshPrices`.
 */
export const usePriceRefresh = (symbols: string[]) => {
  const { refreshPrices } = useMarketData();
  // Stable key so the effect only re-runs when the symbol set actually changes.
  const key = useMemo(() => [...symbols].sort().join(','), [symbols]);

  useEffect(() => {
    if (!key) return;
    const list = key.split(',');
    refreshPrices(list);
    const id = setInterval(() => refreshPrices(list), REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [key, refreshPrices]);
};
