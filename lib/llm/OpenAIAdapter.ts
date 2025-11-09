/**
 * OpenAI Adapter
 */

import { LLMAdapter, PortfolioWeight, Symbol, RiskMode, LLMModel } from '@/lib/types'
import OpenAI from 'openai'
import { getSystemPrompt, getUserPrompt, getFallbackPrompt } from './prompts'
import { parseLLMResponse, validateAndNormalizeWeights } from './validation'
import { getAllowedSymbols } from '@/lib/universe'
import { generateRealisticMockPortfolio } from './mockPortfolioGenerator'

export class OpenAIAdapter implements LLMAdapter {
  private client: OpenAI | null = null
  private maxRetries = 2

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY
    if (apiKey) {
      this.client = new OpenAI({ apiKey })
    } else {
      console.warn('OpenAIAdapter: OPENAI_API_KEY not set, will return mock data')
    }
  }

  async generatePortfolio(
    symbols: Symbol[],
    risk: RiskMode,
    start: string,
    end: string,
    model: LLMModel
  ): Promise<PortfolioWeight[]> {
    if (!this.client) {
      // Return mock data if API key not set
      return this.generateMockPortfolio(symbols, risk)
    }

    const allowedSymbols = getAllowedSymbols()
    const systemPrompt = getSystemPrompt(allowedSymbols)
    const userPrompt = getUserPrompt(risk, start, end, allowedSymbols)

    // Map model names to OpenAI API model IDs
    const modelMap: Record<string, string> = {
      'gpt-4o': 'gpt-4o',
      'gpt-3.5-turbo': 'gpt-3.5-turbo',
    }
    
    const openAIModel = modelMap[model] || 'gpt-4o'

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const completion = await this.client.chat.completions.create({
          model: openAIModel,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        })

        const content = completion.choices[0]?.message?.content || ''
        if (!content) {
          throw new Error('Empty response from OpenAI')
        }

        const parsed = parseLLMResponse(content)
        if (parsed.length === 0 && attempt < this.maxRetries) {
          // Retry with fallback prompt
          const fallbackCompletion = await this.client.chat.completions.create({
            model: openAIModel,
            messages: [
              { role: 'system', content: getFallbackPrompt() },
              { role: 'user', content: userPrompt },
            ],
            temperature: 0.3,
            max_tokens: 1000,
          })

          const fallbackContent = fallbackCompletion.choices[0]?.message?.content || ''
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
      } catch (error: any) {
        // Check if it's a model access error
        const errorMessage = error?.message || String(error)
        const isModelError = 
          errorMessage.includes('does not exist') ||
          errorMessage.includes('not have access') ||
          errorMessage.includes('model') && errorMessage.includes('404') ||
          error?.status === 404
        
        if (isModelError && attempt === this.maxRetries) {
          console.error(`OpenAIAdapter: Model '${openAIModel}' not available. Falling back to mock data.`)
          console.error('   Error:', errorMessage.substring(0, 200))
          return this.generateMockPortfolio(symbols, risk)
        }
        
        if (attempt === this.maxRetries) {
          console.error('OpenAIAdapter error:', errorMessage.substring(0, 200))
          // Fall back to mock data for better UX
          console.warn('OpenAIAdapter: Falling back to mock data due to error')
          return this.generateMockPortfolio(symbols, risk)
        }
        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
      }
    }

    // Fallback to mock data if we reach here
    console.warn('OpenAIAdapter: Unexpected end of retry loop, using mock data')
    return this.generateMockPortfolio(symbols, risk)
  }

  private generateMockPortfolio(symbols: Symbol[], risk: RiskMode): PortfolioWeight[] {
    return generateRealisticMockPortfolio(symbols, risk)
  }
}

