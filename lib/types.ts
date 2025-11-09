/**
 * Core types for the portfolio visualization application
 */

export type Symbol = string

export type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL'

export type RiskMode = 'low' | 'balanced' | 'high'

export type LLMModel = 'gpt-4o' | 'gpt-3.5-turbo' | 'llama-3' | 'qwen' | 'mistral' | 'claude-3' | 'gemini-pro' | 'gemini-1.5-pro'

export interface Candle {
  date: string // ISO 8601 date string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface ChartData {
  symbol: Symbol
  timeframe: Timeframe
  candles: Candle[]
  lastUpdated: string
}

export interface PortfolioWeight {
  ticker: string
  weight: number
}

export interface PredictionResult {
  model: LLMModel
  status: 'pending' | 'success' | 'failed'
  weights: PortfolioWeight[]
  error?: string
  timestamp: string
}

export interface PredictionPayload {
  symbols: Symbol[]
  risk: RiskMode
  models: LLMModel[]
  start: string // ISO 8601 date string
  end: string // ISO 8601 date string
}

export interface PredictionResponse {
  results: PredictionResult[]
  cached: boolean
  cacheKey: string
}

export interface BacktestMetrics {
  cumulativeReturn: number
  annualizedVolatility: number
  beta: number
  sharpeRatio: number
  maxDrawdown: number
}

export interface BacktestResult {
  metrics: BacktestMetrics
  equityCurve: Array<{ date: string; value: number }>
  weights: PortfolioWeight[]
  model: LLMModel
}

export interface UniverseResponse {
  symbols: Symbol[]
  lastRefresh: string
}

export interface ChartQueryParams {
  symbol: Symbol
  tf: Timeframe
  range?: string
}

export interface DataAdapter {
  getCandles(symbol: Symbol, start: string, end: string): Promise<Candle[]>
  getIndexCandles(index: string, start: string, end: string): Promise<Candle[]>
}

export interface LLMAdapter {
  generatePortfolio(
    symbols: Symbol[],
    risk: RiskMode,
    start: string,
    end: string,
    model: LLMModel
  ): Promise<PortfolioWeight[]>
}

