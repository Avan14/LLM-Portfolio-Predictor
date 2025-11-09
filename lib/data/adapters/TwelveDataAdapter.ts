/**
 * Twelve Data Adapter (mock implementation)
 * Pluggable adapter for Twelve Data API
 */

import { DataAdapter, Candle, Symbol } from '@/lib/types'
import { generateRealisticMockCandles } from '../mockDataGenerator'

export class TwelveDataAdapter implements DataAdapter {
  private apiKey: string
  private baseUrl = 'https://api.twelvedata.com'

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.TWELVE_DATA_API_KEY || ''
  }

  /**
   * Get candles for a symbol (mock implementation)
   */
  async getCandles(symbol: Symbol, start: string, end: string): Promise<Candle[]> {
    // In production, this would make actual API calls
    // For now, return mock data
    console.warn('TwelveDataAdapter: Using mock data (not implemented)')

    return this.generateMockCandles(symbol, start, end)
  }

  /**
   * Get index candles (mock implementation)
   */
  async getIndexCandles(index: string, start: string, end: string): Promise<Candle[]> {
    console.warn('TwelveDataAdapter: Using mock index data (not implemented)')
    return this.generateMockCandles(index, start, end, true)
  }

  /**
   * Generate mock candles
   */
  private generateMockCandles(
    symbol: Symbol,
    start: string,
    end: string,
    isIndex = false
  ): Candle[] {
    return generateRealisticMockCandles({
      symbol,
      start,
      end,
      isIndex,
    })
  }
}

