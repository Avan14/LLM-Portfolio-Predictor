/**
 * Tests for backtest metrics
 */

import { describe, it, expect } from 'vitest'
import {
  calculateAnnualizedVolatility,
  calculateCumulativeReturn,
  calculateBeta,
  calculateSharpeRatio,
  calculateMaxDrawdown,
  calculateAllMetrics,
} from '../metrics'

describe('Backtest Metrics', () => {
  describe('calculateAnnualizedVolatility', () => {
    it('should return 0 for empty returns', () => {
      expect(calculateAnnualizedVolatility([])).toBe(0)
    })

    it('should calculate volatility correctly', () => {
      const returns = [0.01, -0.02, 0.03, -0.01, 0.02]
      const volatility = calculateAnnualizedVolatility(returns)
      expect(volatility).toBeGreaterThan(0)
    })
  })

  describe('calculateCumulativeReturn', () => {
    it('should return 0 for empty returns', () => {
      expect(calculateCumulativeReturn([])).toBe(0)
    })

    it('should calculate cumulative return correctly', () => {
      const returns = [0.1, 0.2, -0.1]
      const cumulative = calculateCumulativeReturn(returns)
      // (1.1 * 1.2 * 0.9) - 1 = 1.188 - 1 = 0.188
      expect(cumulative).toBeCloseTo(0.188, 3)
    })
  })

  describe('calculateBeta', () => {
    it('should return 0 for empty arrays', () => {
      expect(calculateBeta([], [])).toBe(0)
    })

    it('should return 0 for mismatched lengths', () => {
      expect(calculateBeta([0.1], [0.1, 0.2])).toBe(0)
    })

    it('should calculate beta correctly', () => {
      const portfolioReturns = [0.02, 0.01, -0.01, 0.03]
      const benchmarkReturns = [0.01, 0.01, -0.01, 0.02]
      const beta = calculateBeta(portfolioReturns, benchmarkReturns)
      expect(beta).toBeGreaterThan(0)
    })
  })

  describe('calculateSharpeRatio', () => {
    it('should return 0 for empty returns', () => {
      expect(calculateSharpeRatio([])).toBe(0)
    })

    it('should calculate Sharpe ratio correctly', () => {
      const returns = [0.01, 0.02, 0.01, 0.02, 0.01]
      const sharpe = calculateSharpeRatio(returns)
      expect(sharpe).toBeGreaterThan(0)
    })
  })

  describe('calculateMaxDrawdown', () => {
    it('should return 0 for empty equity curve', () => {
      expect(calculateMaxDrawdown([])).toBe(0)
    })

    it('should calculate max drawdown correctly', () => {
      const equityCurve = [1.0, 1.1, 1.2, 1.0, 1.05, 0.9, 1.0]
      const maxDrawdown = calculateMaxDrawdown(equityCurve)
      // Peak: 1.2, Trough: 0.9, Drawdown: (1.2 - 0.9) / 1.2 = 0.25
      expect(maxDrawdown).toBeCloseTo(0.25, 2)
    })
  })

  describe('calculateAllMetrics', () => {
    it('should calculate all metrics', () => {
      const portfolioReturns = [0.01, 0.02, -0.01, 0.03, 0.01]
      const benchmarkReturns = [0.01, 0.01, -0.01, 0.02, 0.01]
      const equityCurve = [1.0, 1.01, 1.03, 1.02, 1.05, 1.06]

      const metrics = calculateAllMetrics(portfolioReturns, benchmarkReturns, equityCurve)

      expect(metrics).toHaveProperty('cumulativeReturn')
      expect(metrics).toHaveProperty('annualizedVolatility')
      expect(metrics).toHaveProperty('beta')
      expect(metrics).toHaveProperty('sharpeRatio')
      expect(metrics).toHaveProperty('maxDrawdown')
    })
  })
})

