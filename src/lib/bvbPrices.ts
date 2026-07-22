import { Platform } from 'react-native';

/**
 * BVB price fetcher.
 *
 * Source: Yahoo Finance `v8/finance/chart` endpoint, which aggregates the
 * official BVB feed for Romanian stocks using the `.RO` suffix. Prices are
 * in RON, typically delayed 15 minutes — sufficient for a dividend tracker
 * that refreshes once an hour.
 *
 * Transport:
 *   - Web: routed via corsproxy.io because Yahoo does not set CORS headers.
 *   - Native: direct fetch (no CORS constraint on iOS / Android).
 *
 * A failed symbol yields `null` — we never throw, so a single bad symbol
 * doesn't poison the whole batch refresh.
 */

const REQUEST_TIMEOUT_MS = 8000;

const buildUrl = (symbol: string): string => {
  const direct = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}.RO?interval=1d&range=1d`;
  return Platform.OS === 'web'
    ? `https://corsproxy.io/?${encodeURIComponent(direct)}`
    : direct;
};

const fetchWithTimeout = async (url: string, timeoutMs: number): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

export const fetchBvbPrice = async (symbol: string): Promise<number | null> => {
  try {
    const res = await fetchWithTimeout(buildUrl(symbol), REQUEST_TIMEOUT_MS);
    if (!res.ok) return null;
    const json: any = await res.json();
    const price = json?.chart?.result?.[0]?.meta?.regularMarketPrice;
    return typeof price === 'number' && isFinite(price) && price > 0 ? price : null;
  } catch {
    return null;
  }
};

export type PriceMap = Record<string, number>;

/**
 * Fetch prices for many symbols in parallel. Returns only the ones we
 * successfully resolved; missing entries mean "no data right now."
 */
export const fetchBvbPrices = async (symbols: string[]): Promise<PriceMap> => {
  if (!symbols.length) return {};
  const unique = [...new Set(symbols)];
  const results = await Promise.all(
    unique.map(async (s) => [s, await fetchBvbPrice(s)] as const)
  );
  const out: PriceMap = {};
  for (const [sym, price] of results) {
    if (price !== null) out[sym] = price;
  }
  return out;
};
