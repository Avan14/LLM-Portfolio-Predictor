/**
 * LLM prompt templates
 */

import { RiskMode, Symbol } from '@/lib/types'

export function getSystemPrompt(symbols: Symbol[]): string {
  return `You are an investment assistant. Return only valid JSON array of {ticker, weight}. Allowed universe: ${symbols.join(', ')}. Weights sum to 1. No explanations.`
}

export function getUserPrompt(
  risk: RiskMode,
  start: string,
  end: string,
  symbols: Symbol[]
): string {
  const riskDescriptions: Record<RiskMode, string> = {
    low: 'low risk, conservative',
    balanced: 'balanced risk, moderate',
    high: 'high risk, aggressive',
  }

  const targetStocks = risk === 'low' ? '8-12' : risk === 'balanced' ? '12-18' : '18-25'

  return `Construct a ${riskDescriptions[risk]} equity portfolio from the allowed universe for the period ${start}–${end}. Target ${targetStocks} stocks. Prefer sector diversification. Return JSON only.`
}

export function getFallbackPrompt(): string {
  return 'Return only valid JSON array. Format: [{"ticker": "SYMBOL", "weight": 0.1}]. Weights must sum to 1. No text, only JSON.'
}

