/**
 * Tests for LLM validation
 */

import { describe, it, expect } from 'vitest'
import { PortfolioWeight } from '@/lib/types'
import { validateAndNormalizeWeights, parseLLMResponse } from '../validation'

describe('LLM Validation', () => {
  describe('validateAndNormalizeWeights', () => {
    it('should reject unknown tickers', () => {
      const weights: PortfolioWeight[] = [
        { ticker: 'INVALID', weight: 0.5 },
        { ticker: 'RELIANCE', weight: 0.5 },
      ]
      const allowedSymbols = ['RELIANCE', 'TCS']

      const { weights: validWeights, errors } = validateAndNormalizeWeights(weights, allowedSymbols)

      expect(validWeights.length).toBe(1)
      expect(validWeights[0].ticker).toBe('RELIANCE')
      expect(errors.length).toBeGreaterThan(0)
    })

    it('should normalize weights to sum to 1', () => {
      const weights: PortfolioWeight[] = [
        { ticker: 'RELIANCE', weight: 0.3 },
        { ticker: 'TCS', weight: 0.3 },
      ]
      const allowedSymbols = ['RELIANCE', 'TCS']

      const { weights: normalized } = validateAndNormalizeWeights(weights, allowedSymbols)

      const sum = normalized.reduce((s, w) => s + w.weight, 0)
      expect(sum).toBeCloseTo(1.0, 2)
    })

    it('should enforce min/max weight constraints', () => {
      const weights: PortfolioWeight[] = [
        { ticker: 'RELIANCE', weight: 0.01 }, // Below min
        { ticker: 'TCS', weight: 0.99 }, // Above max
      ]
      const allowedSymbols = ['RELIANCE', 'TCS']

      const { weights: constrained } = validateAndNormalizeWeights(weights, allowedSymbols)

      // After normalization, weights should be within constraints
      constrained.forEach((w) => {
        expect(w.weight).toBeGreaterThanOrEqual(0.05)
        expect(w.weight).toBeLessThanOrEqual(0.15)
      })
    })

    it('should return error for zero total weight', () => {
      const weights: PortfolioWeight[] = [
        { ticker: 'RELIANCE', weight: 0 },
        { ticker: 'TCS', weight: 0 },
      ]
      const allowedSymbols = ['RELIANCE', 'TCS']

      const { weights: validWeights, errors } = validateAndNormalizeWeights(weights, allowedSymbols)

      expect(validWeights.length).toBe(0)
      expect(errors.length).toBeGreaterThan(0)
    })
  })

  describe('parseLLMResponse', () => {
    it('should parse valid JSON array', () => {
      const response = '[{"ticker": "RELIANCE", "weight": 0.5}, {"ticker": "TCS", "weight": 0.5}]'
      const parsed = parseLLMResponse(response)

      expect(parsed).toHaveLength(2)
      expect(parsed[0].ticker).toBe('RELIANCE')
      expect(parsed[0].weight).toBe(0.5)
    })

    it('should extract JSON from text with explanation', () => {
      const response = 'Here is the portfolio: [{"ticker": "RELIANCE", "weight": 0.5}]'
      const parsed = parseLLMResponse(response)

      expect(parsed.length).toBeGreaterThan(0)
      expect(parsed[0].ticker).toBe('RELIANCE')
    })

    it('should return empty array for invalid JSON', () => {
      const response = 'This is not valid JSON'
      const parsed = parseLLMResponse(response)

      expect(parsed).toEqual([])
    })

    it('should handle alternative field names', () => {
      const response = '[{"symbol": "RELIANCE", "weight": 0.5}]'
      const parsed = parseLLMResponse(response)

      expect(parsed.length).toBeGreaterThan(0)
      expect(parsed[0].ticker).toBe('RELIANCE')
    })
  })
})

