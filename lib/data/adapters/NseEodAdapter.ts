/**
 * NSE EOD Data Adapter
 * Reads normalized EOD/index OHLCV from local files/DB (mockable)
 */

import { DataAdapter, Candle, Symbol } from '@/lib/types'
import fs from 'fs/promises'
import path from 'path'
import { generateRealisticMockCandles } from '../mockDataGenerator'

export class NseEodAdapter implements DataAdapter {
  private dataPath: string
  private loggedMissingFiles: Set<string> = new Set()

  constructor(dataPath?: string) {
    this.dataPath = dataPath || process.env.NSE_EOD_DATA_PATH || './data/nse_eod'
  }

  /**
   * Get candles for a symbol
   */
  async getCandles(symbol: Symbol, start: string, end: string): Promise<Candle[]> {
    try {
      // Try to read from file system
      const filePath = path.join(this.dataPath, `${symbol.toUpperCase()}.json`)
      const fileContent = await fs.readFile(filePath, 'utf-8')
      const data = JSON.parse(fileContent)

      // Filter by date range
      const startDate = new Date(start)
      const endDate = new Date(end)

      return data
        .filter((candle: Candle) => {
          const candleDate = new Date(candle.date)
          return candleDate >= startDate && candleDate <= endDate
        })
        .sort((a: Candle, b: Candle) => new Date(a.date).getTime() - new Date(b.date).getTime())
    } catch (error: any) {
      // Fallback to mock data if file doesn't exist
      // Only log file not found errors briefly (expected behavior)
      if (error?.code === 'ENOENT') {
        // File doesn't exist - this is expected when using mock data
        // Only log once per symbol to reduce noise
        if (!this.loggedMissingFiles.has(symbol)) {
          this.loggedMissingFiles.add(symbol)
          console.log(`ℹ️  Using mock data for ${symbol} (data file not found)`)
        }
      } else {
        // Other errors (permissions, corrupt files, etc.) should be logged
        console.warn(`Failed to load data for ${symbol}:`, error.message)
      }
      return this.generateMockCandles(symbol, start, end)
    }
  }

  /**
   * Get index candles
   */
  async getIndexCandles(index: string, start: string, end: string): Promise<Candle[]> {
    try {
      const filePath = path.join(this.dataPath, `index_${index.toUpperCase()}.json`)
      const fileContent = await fs.readFile(filePath, 'utf-8')
      const data = JSON.parse(fileContent)

      const startDate = new Date(start)
      const endDate = new Date(end)

      return data
        .filter((candle: Candle) => {
          const candleDate = new Date(candle.date)
          return candleDate >= startDate && candleDate <= endDate
        })
        .sort((a: Candle, b: Candle) => new Date(a.date).getTime() - new Date(b.date).getTime())
    } catch (error: any) {
      // Fallback to mock data if file doesn't exist
      if (error?.code === 'ENOENT') {
        // File doesn't exist - this is expected when using mock data
        if (!this.loggedMissingFiles.has(`index_${index}`)) {
          this.loggedMissingFiles.add(`index_${index}`)
          console.log(`ℹ️  Using mock data for index ${index} (data file not found)`)
        }
      } else {
        console.warn(`Failed to load index data for ${index}:`, error.message)
      }
      return this.generateMockCandles(index, start, end, true)
    }
  }

  /**
   * Generate mock candles for development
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

