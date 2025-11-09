/**
 * Tests for portfolio calculations
 */

import { describe, it, expect } from 'vitest'
import { Candle, PortfolioWeight } from '@/lib/types'
import {
  calculateReturns,
  calculatePortfolioReturns,
  calculateEquityCurve,
  alignCandlesByDate,
} from '../portfolio'

describe('Portfolio Calculations', () => {
  describe('calculateReturns', () => {
    it('should return empty array for single candle', () => {
      const candles: Candle[] = [
        { date: '2024-01-01', open: 100, high: 105, low: 95, close: 100, volume: 1000 },
      ]
      expect(calculateReturns(candles)).toEqual([])
    })

    it('should calculate returns correctly', () => {
      const candles: Candle[] = [
        { date: '2024-01-01', open: 100, high: 105, low: 95, close: 100, volume: 1000 },
        { date: '2024-01-02', open: 100, high: 110, low: 95, close: 110, volume: 1000 },
      ]
      const returns = calculateReturns(candles)
      expect(returns).toHaveLength(1)
      expect(returns[0]).toBe(0.1) // (110 - 100) / 100
    })
  })

  describe('calculatePortfolioReturns', () => {
    it('should return empty array for empty weights', () => {
      const stockReturns: Record<string, number[]> = {
        AAPL: [0.01, 0.02],
      }
      expect(calculatePortfolioReturns(stockReturns, [])).toEqual([])
    })

    it('should calculate portfolio returns correctly', () => {
      const stockReturns: Record<string, number[]> = {
        AAPL: [0.1, 0.2],
        GOOGL: [0.05, 0.15],
      }
      const weights: PortfolioWeight[] = [
        { ticker: 'AAPL', weight: 0.6 },
        { ticker: 'GOOGL', weight: 0.4 },
      ]
      const portfolioReturns = calculatePortfolioReturns(stockReturns, weights)
      expect(portfolioReturns).toHaveLength(2)
      expect(portfolioReturns[0]).toBeCloseTo(0.08, 2) // 0.1 * 0.6 + 0.05 * 0.4
      expect(portfolioReturns[1]).toBeCloseTo(0.18, 2) // 0.2 * 0.6 + 0.15 * 0.4
    })
  })

  describe('calculateEquityCurve', () => {
    it('should return initial value for empty returns', () => {
      expect(calculateEquityCurve([])).toEqual([1])
    })

    it('should calculate equity curve correctly', () => {
      const returns = [0.1, 0.2, -0.1]
      const equityCurve = calculateEquityCurve(returns, 1.0)
      expect(equityCurve).toHaveLength(4)
      expect(equityCurve[0]).toBe(1.0)
      expect(equityCurve[1]).toBe(1.1) // 1.0 * 1.1
      expect(equityCurve[2]).toBeCloseTo(1.32, 2) // 1.1 * 1.2
      expect(equityCurve[3]).toBeCloseTo(1.188, 2) // 1.32 * 0.9
    })
  })

  describe('alignCandlesByDate', () => {
    it('should align candles by date', () => {
      const candlesBySymbol: Record<string, Candle[]> = {
        AAPL: [
          { date: '2024-01-01', open: 100, high: 105, low: 95, close: 100, volume: 1000 },
          { date: '2024-01-02', open: 100, high: 110, low: 95, close: 110, volume: 1000 },
        ],
        GOOGL: [
          { date: '2024-01-01', open: 200, high: 205, low: 195, close: 200, volume: 2000 },
          { date: '2024-01-03', open: 210, high: 215, low: 205, close: 210, volume: 2000 },
        ],
      }

      const { dates, aligned } = alignCandlesByDate(candlesBySymbol)

      expect(dates).toContain('2024-01-01')
      expect(dates).toContain('2024-01-02')
      expect(dates).toContain('2024-01-03')
      expect(aligned.AAPL).toHaveLength(dates.length)
      expect(aligned.GOOGL).toHaveLength(dates.length)
    })
  })
})

