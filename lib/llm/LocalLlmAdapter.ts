/**
 * Local LLM Adapter (for Ollama, LM Studio, etc.)
 */

import { LLMAdapter, PortfolioWeight, Symbol, RiskMode, LLMModel } from '@/lib/types'
import { getSystemPrompt, getUserPrompt, getFallbackPrompt } from './prompts'
import { parseLLMResponse, validateAndNormalizeWeights } from './validation'
import { getAllowedSymbols } from '@/lib/universe'
import { generateRealisticMockPortfolio } from './mockPortfolioGenerator'

export class LocalLlmAdapter implements LLMAdapter {
  private endpoint: string
  private maxRetries = 2

  constructor() {
    this.endpoint = process.env.LOCAL_LLM_ENDPOINT || 'http://localhost:11434/api/generate'
  }

  async generatePortfolio(
    symbols: Symbol[],
    risk: RiskMode,
    start: string,
    end: string,
    model: LLMModel
  ): Promise<PortfolioWeight[]> {
    const allowedSymbols = getAllowedSymbols()
    const systemPrompt = getSystemPrompt(allowedSymbols)
    const userPrompt = getUserPrompt(risk, start, end, allowedSymbols)

    // Map model names to local model names
    const localModelMap: Record<string, string> = {
      'llama-3': 'llama3',
      'qwen': 'qwen',
      'mistral': 'mistral',
      'gpt-4': 'llama3', // Fallback
      'gpt-4-turbo': 'llama3', // Fallback
      'claude-3': 'llama3', // Fallback
    }

    const localModel = localModelMap[model] || 'llama3'

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        // Try Ollama-style API first
        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: localModel,
            prompt: `${systemPrompt}\n\n${userPrompt}`,
            stream: false,
            options: {
              temperature: 0.7,
            },
          }),
        })

        if (!response.ok) {
          // Try chat completion format (LM Studio style)
          const chatResponse = await fetch(this.endpoint.replace('/generate', '/chat/completions'), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: localModel,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
              ],
              temperature: 0.7,
            }),
          })

          if (!chatResponse.ok) {
            throw new Error(`Local LLM API error: ${chatResponse.status}`)
          }

          const chatData = await chatResponse.json()
          const content = chatData.choices?.[0]?.message?.content || chatData.response || ''

          const parsed = parseLLMResponse(content)
          if (parsed.length > 0) {
            const { weights } = validateAndNormalizeWeights(parsed, allowedSymbols)
            if (weights.length > 0) {
              return weights
            }
          }
        } else {
          const data = await response.json()
          const content = data.response || ''

          const parsed = parseLLMResponse(content)
          if (parsed.length > 0) {
            const { weights } = validateAndNormalizeWeights(parsed, allowedSymbols)
            if (weights.length > 0) {
              return weights
            }
          }
        }

        if (attempt === this.maxRetries) {
          throw new Error('Failed to generate valid portfolio after retries')
        }
      } catch (error) {
        if (attempt === this.maxRetries) {
          console.error('LocalLlmAdapter error:', error)
          // Return mock data if local LLM is not available
          return this.generateMockPortfolio(symbols, risk)
        }
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
      }
    }

    // Fallback to mock data
    return this.generateMockPortfolio(symbols, risk)
  }

  private generateMockPortfolio(symbols: Symbol[], risk: RiskMode): PortfolioWeight[] {
    return generateRealisticMockPortfolio(symbols, risk)
  }
}

