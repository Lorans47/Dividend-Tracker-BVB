import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Holding } from '../types';
import { getUserId } from '../lib/userId';
import {
  fetchPortfolio,
  fetchFavorites,
  insertHolding,
  updateHoldingShares,
  deleteHolding,
  addFavorite,
  deleteFavorite,
} from '../lib/supabaseApi';

type PortfolioContextType = {
  portfolio: Holding[];
  favorites: string[];
  hydrated: boolean;
  addHolding: (symbol: string, shares: number) => void;
  updateShares: (symbol: string, shares: number) => void;
  removeHolding: (symbol: string) => void;
  toggleFavorite: (symbol: string) => void;
};

const CACHE_KEY = '@dividend_tracker/v1';

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

const swallow = (label: string) => (err: unknown) => {
  if (__DEV__) console.warn(`[portfolio] ${label} failed:`, err);
};

export const PortfolioProvider = ({ children }: { children: ReactNode }) => {
  const [portfolio, setPortfolio] = useState<Holding[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const userIdRef = useRef<string | null>(null);
  const portfolioRef = useRef<Holding[]>([]);

  useEffect(() => {
    portfolioRef.current = portfolio;
  }, [portfolio]);

  useEffect(() => {
    (async () => {
      let cachedPortfolio: Holding[] = [];
      let cachedFavorites: string[] = [];
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.portfolio)) cachedPortfolio = parsed.portfolio;
          if (Array.isArray(parsed.favorites)) cachedFavorites = parsed.favorites;
        }
      } catch {}

      setPortfolio(cachedPortfolio);
      setFavorites(cachedFavorites);

      try {
        const uid = await getUserId();
        userIdRef.current = uid;
        const [p, f] = await Promise.all([fetchPortfolio(uid), fetchFavorites(uid)]);
        setPortfolio(p);
        setFavorites(f);
      } catch (err) {
        swallow('initial fetch')(err);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ portfolio, favorites })
    ).catch(() => {});
  }, [portfolio, favorites, hydrated]);

  const addHolding = useCallback((symbol: string, shares: number) => {
    const existing = portfolioRef.current.find((h) => h.symbol === symbol);
    const newTotal = (existing?.shares ?? 0) + shares;
    setPortfolio((prev) => {
      const found = prev.find((h) => h.symbol === symbol);
      return found
        ? prev.map((h) =>
            h.symbol === symbol ? { ...h, shares: h.shares + shares } : h
          )
        : [...prev, { symbol, shares }];
    });
    const uid = userIdRef.current;
    if (!uid) return;
    const action = existing
      ? updateHoldingShares(uid, symbol, newTotal)
      : insertHolding(uid, symbol, shares);
    action.catch(swallow('addHolding'));
  }, []);

  const updateShares = useCallback((symbol: string, shares: number) => {
    setPortfolio((prev) =>
      prev.map((h) => (h.symbol === symbol ? { ...h, shares } : h))
    );
    const uid = userIdRef.current;
    if (uid) updateHoldingShares(uid, symbol, shares).catch(swallow('updateShares'));
  }, []);

  const removeHolding = useCallback((symbol: string) => {
    setPortfolio((prev) => prev.filter((h) => h.symbol !== symbol));
    const uid = userIdRef.current;
    if (uid) deleteHolding(uid, symbol).catch(swallow('removeHolding'));
  }, []);

  const toggleFavorite = useCallback((symbol: string) => {
    let willAdd = false;
    setFavorites((prev) => {
      if (prev.includes(symbol)) {
        willAdd = false;
        return prev.filter((s) => s !== symbol);
      }
      willAdd = true;
      return [...prev, symbol];
    });
    const uid = userIdRef.current;
    if (!uid) return;
    const action = willAdd ? addFavorite(uid, symbol) : deleteFavorite(uid, symbol);
    action.catch(swallow('toggleFavorite'));
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        favorites,
        hydrated,
        addHolding,
        updateShares,
        removeHolding,
        toggleFavorite,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
};
