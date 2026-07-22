import { supabase } from './supabaseClient';
import { Company, Dividend, Holding } from '../types';

const toIsoDate = (v: unknown): string => {
  if (typeof v !== 'string') return '';
  return v.includes('T') ? v.slice(0, 10) : v;
};

export const fetchCompanies = async (): Promise<Company[]> => {
  const { data, error } = await supabase
    .from('companies')
    .select('symbol, name')
    .order('symbol');
  if (error) throw error;
  return (data ?? []).map((r: any) => ({ symbol: r.symbol, name: r.name }));
};

export const fetchDividends = async (): Promise<Dividend[]> => {
  const { data, error } = await supabase
    .from('dividends')
    .select('symbol, dividend_per_share, ex_date, payment_date');
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    symbol: r.symbol,
    dividendPerShare: Number(r.dividend_per_share),
    exDate: toIsoDate(r.ex_date),
    paymentDate: toIsoDate(r.payment_date),
  }));
};

export const fetchPortfolio = async (userId: string): Promise<Holding[]> => {
  const { data, error } = await supabase
    .from('portfolio')
    .select('company_symbol, shares')
    .eq('user_id', userId);
  if (error) throw error;
  return (data ?? []).map((r: any) => ({
    symbol: r.company_symbol,
    shares: Number(r.shares),
  }));
};

export const insertHolding = async (
  userId: string,
  symbol: string,
  shares: number
): Promise<void> => {
  const { error } = await supabase
    .from('portfolio')
    .insert({ user_id: userId, company_symbol: symbol, shares });
  if (error) throw error;
};

export const updateHoldingShares = async (
  userId: string,
  symbol: string,
  shares: number
): Promise<void> => {
  const { error } = await supabase
    .from('portfolio')
    .update({ shares })
    .eq('user_id', userId)
    .eq('company_symbol', symbol);
  if (error) throw error;
};

export const deleteHolding = async (
  userId: string,
  symbol: string
): Promise<void> => {
  const { error } = await supabase
    .from('portfolio')
    .delete()
    .eq('user_id', userId)
    .eq('company_symbol', symbol);
  if (error) throw error;
};

export const fetchFavorites = async (userId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from('favorites')
    .select('company_symbol')
    .eq('user_id', userId);
  if (error) throw error;
  return (data ?? []).map((r: any) => r.company_symbol);
};

export const addFavorite = async (
  userId: string,
  symbol: string
): Promise<void> => {
  const { error } = await supabase
    .from('favorites')
    .insert({ user_id: userId, company_symbol: symbol });
  if (error) throw error;
};

export const deleteFavorite = async (
  userId: string,
  symbol: string
): Promise<void> => {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('company_symbol', symbol);
  if (error) throw error;
};
