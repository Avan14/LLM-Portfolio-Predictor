/**
 * Universe management - fixed NIFTY-like list for demo
 */

import { Symbol } from './types'

// Fixed universe of NIFTY 50-like stocks (demo subset)
export const ALLOWED_UNIVERSE: Symbol[] = [
  'RELIANCE',
  'TCS',
  'HDFCBANK',
  'ICICIBANK',
  'INFY',
  'HINDUNILVR',
  'ITC',
  'SBIN',
  'BHARTIARTL',
  'BAJFINANCE',
  'LICI',
  'LT',
  'HCLTECH',
  'AXISBANK',
  'KOTAKBANK',
  'ASIANPAINT',
  'TITAN',
  'MARUTI',
  'ULTRACEMCO',
  'TATAMOTORS',
  'NESTLEIND',
  'SUNPHARMA',
  'ONGC',
  'NTPC',
  'WIPRO',
  'POWERGRID',
  'HINDALCO',
  'COALINDIA',
  'JSWSTEEL',
  'TATASTEEL',
  'GRASIM',
  'DIVISLAB',
  'ADANIENT',
  'TECHM',
  'BAJAJFINSV',
  'ADANIPORTS',
  'CIPLA',
  'INDUSINDBK',
  'EICHERMOT',
  'BRITANNIA',
  'HEROMOTOCO',
  'APOLLOHOSP',
  'SBILIFE',
  'DRREDDY',
  'BPCL',
  'M&M',
  'ADANIPOWER',
  'MARICO',
  'GODREJCP',
  'TATACONSUM',
]

export const BENCHMARK_INDEX = 'NIFTY50'

/**
 * Validate if a symbol is in the allowed universe
 */
export function validateSymbol(symbol: Symbol): boolean {
  return ALLOWED_UNIVERSE.includes(symbol.toUpperCase())
}

/**
 * Validate an array of symbols and return only valid ones
 */
export function validateSymbols(symbols: Symbol[]): Symbol[] {
  return symbols.filter((s) => validateSymbol(s.toUpperCase())).map((s) => s.toUpperCase())
}

/**
 * Get all allowed symbols
 */
export function getAllowedSymbols(): Symbol[] {
  return [...ALLOWED_UNIVERSE]
}

/**
 * Get last refresh timestamp (mock for demo)
 */
export function getLastRefresh(): string {
  return new Date().toISOString()
}

