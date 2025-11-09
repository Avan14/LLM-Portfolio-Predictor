/**
 * OpenRouter Adapter
 */

import { LLMAdapter, PortfolioWeight, Symbol, RiskMode, LLMModel } from '@/lib/types'
import { getSystemPrompt, getUserPrompt, getFallbackPrompt } from './prompts'
import { parseLLMResponse, validateAndNormalizeWeights } from './validation'
import { getAllowedSymbols } from '@/lib/universe'
import { generateRealisticMockPortfolio } from './mockPortfolioGenerator'

export class OpenRouterAdapter implements LLMAdapter {
  private apiKey: string
  private baseUrl: string
  private maxRetries = 2

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY || ''
    this.baseUrl = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1'
  }

  async generatePortfolio(
    symbols: Symbol[],
    risk: RiskMode,
    start: string,
    end: string,
    model: LLMModel
  ): Promise<PortfolioWeight[]> {
    if (!this.apiKey) {
      console.warn('OpenRouterAdapter: OPENROUTER_API_KEY not set, using mock data')
      return this.generateMockPortfolio(symbols, risk)
    }

    const allowedSymbols = getAllowedSymbols()
    const systemPrompt = getSystemPrompt(allowedSymbols)
    const userPrompt = getUserPrompt(risk, start, end, allowedSymbols)

    // Map model names to OpenRouter model IDs
    const modelMap: Record<string, string> = {
      'gpt-4o': 'openai/gpt-4o',
      'gpt-3.5-turbo': 'openai/gpt-3.5-turbo',
      'llama-3': 'meta-llama/llama-3-70b-instruct',
      'qwen': 'qwen/qwen-2.5-72b-instruct',
      'mistral': 'mistralai/mistral-large',
      'claude-3': 'anthropic/claude-3-opus',
    }

    const openRouterModel = modelMap[model] || 'openai/gpt-4o'

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
            'X-Title': 'FirSeKam Portfolio',
          },
          body: JSON.stringify({
            model: openRouterModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.7,
            max_tokens: 1000,
          }),
        })

        if (!response.ok) {
          throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()
        const content = data.choices?.[0]?.message?.content || ''

        if (!content) {
          throw new Error('Empty response from OpenRouter')
        }

        const parsed = parseLLMResponse(content)
        if (parsed.length === 0 && attempt < this.maxRetries) {
          // Retry with fallback prompt
          const fallbackResponse = await fetch(`${this.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${this.apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: openRouterModel,
              messages: [
                { role: 'system', content: getFallbackPrompt() },
                { role: 'user', content: userPrompt },
              ],
              temperature: 0.3,
              max_tokens: 1000,
            }),
          })

          const fallbackData = await fallbackResponse.json()
          const fallbackContent = fallbackData.choices?.[0]?.message?.content || ''
          const fallbackParsed = parseLLMResponse(fallbackContent)

          if (fallbackParsed.length > 0) {
            const { weights, errors } = validateAndNormalizeWeights(fallbackParsed, allowedSymbols)
            if (weights.length > 0) {
              return weights
            }
          }
        }

        if (parsed.length > 0) {
          const { weights, errors } = validateAndNormalizeWeights(parsed, allowedSymbols)
          if (weights.length > 0) {
            return weights
          }
        }

        if (attempt === this.maxRetries) {
          throw new Error('Failed to generate valid portfolio after retries')
        }
      } catch (error) {
        if (attempt === this.maxRetries) {
          console.error('OpenRouterAdapter error:', error)
          throw error
        }
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
      }
    }

    throw new Error('Failed to generate portfolio')
  }

  private generateMockPortfolio(symbols: Symbol[], risk: RiskMode): PortfolioWeight[] {
    return generateRealisticMockPortfolio(symbols, risk)
  }
}

