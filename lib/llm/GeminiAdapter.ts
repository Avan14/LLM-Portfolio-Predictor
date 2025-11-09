/**
 * Gemini Adapter
 */

import { LLMAdapter, PortfolioWeight, Symbol, RiskMode, LLMModel } from '@/lib/types'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSystemPrompt, getUserPrompt, getFallbackPrompt } from './prompts'
import { parseLLMResponse, validateAndNormalizeWeights } from './validation'
import { getAllowedSymbols } from '@/lib/universe'
import { generateRealisticMockPortfolio } from './mockPortfolioGenerator'

export class GeminiAdapter implements LLMAdapter {
  private client: GoogleGenerativeAI | null = null
  private maxRetries = 2

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY?.trim()
    if (apiKey && apiKey.length > 0) {
      try {
        this.client = new GoogleGenerativeAI(apiKey)
      } catch (error) {
        console.warn('GeminiAdapter: Failed to initialize client:', error)
        this.client = null
      }
    } else {
      console.warn('GeminiAdapter: GEMINI_API_KEY not set, will return mock data')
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

    // Map model names to Gemini model IDs
    const modelMap: Record<string, string> = {
      'gemini-pro': 'gemini-pro',
      'gemini-1.5-pro': 'gemini-1.5-pro',
    }

    const geminiModel = modelMap[model] || 'gemini-pro'

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const genModel = this.client.getGenerativeModel({ 
          model: geminiModel,
          systemInstruction: systemPrompt,
        })

        // Generate content with user prompt
        // System instruction is set when creating the model
        const result = await genModel.generateContent(userPrompt, {
          temperature: 0.7,
          maxOutputTokens: 1000,
        })

        const response = result.response
        const content = response.text()

        if (!content) {
          throw new Error('Empty response from Gemini')
        }

        const parsed = parseLLMResponse(content)
        if (parsed.length === 0 && attempt < this.maxRetries) {
          // Retry with fallback prompt
          const fallbackModel = this.client.getGenerativeModel({ 
            model: geminiModel,
            systemInstruction: getFallbackPrompt(),
          })
          const fallbackResult = await fallbackModel.generateContent(userPrompt, {
            temperature: 0.3,
            maxOutputTokens: 1000,
          })

          const fallbackResponse = fallbackResult.response
          const fallbackContent = fallbackResponse.text()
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
        // Check if it's an API key error - Google Generative AI SDK throws errors with specific structure
        const errorMessage = error?.message || String(error)
        const errorString = JSON.stringify(error) || ''
        const isApiKeyError = 
          errorMessage.includes('API key') || 
          errorMessage.includes('API_KEY_INVALID') ||
          errorMessage.includes('API key not valid') ||
          errorString.includes('API_KEY_INVALID') ||
          (error?.status === 400 && (errorMessage.includes('invalid') || errorMessage.includes('API key'))) ||
          error?.cause?.message?.includes('API key') ||
          error?.response?.status === 400
        
        // Log detailed error for debugging
        if (attempt === 0) {
          console.warn(`GeminiAdapter: Attempt ${attempt + 1} failed:`, errorMessage.substring(0, 200))
        }
        
        if (isApiKeyError) {
          console.error('GeminiAdapter: API key error detected. Please check your GEMINI_API_KEY in .env file')
          console.error('   Error:', errorMessage.substring(0, 300))
          // Return mock data instead of throwing error
          return this.generateMockPortfolio(symbols, risk)
        }
        
        if (attempt === this.maxRetries) {
          console.error('GeminiAdapter: Max retries reached. Error:', errorMessage.substring(0, 200))
          // For other errors, also fall back to mock data for better UX
          console.warn('GeminiAdapter: Falling back to mock data due to error')
          return this.generateMockPortfolio(symbols, risk)
        }
        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
      }
    }

    // This should never be reached, but fallback to mock data just in case
    console.warn('GeminiAdapter: Unexpected end of retry loop, using mock data')
    return this.generateMockPortfolio(symbols, risk)
  }

  private generateMockPortfolio(symbols: Symbol[], risk: RiskMode): PortfolioWeight[] {
    return generateRealisticMockPortfolio(symbols, risk)
  }
}

