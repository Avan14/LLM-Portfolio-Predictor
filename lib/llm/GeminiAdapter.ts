/**
 * Gemini Adapter (using stable v1 API)
 */

import { LLMAdapter, PortfolioWeight, Symbol, RiskMode, LLMModel } from '@/lib/types'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSystemPrompt, getUserPrompt } from './prompts'
import { parseLLMResponse, validateAndNormalizeWeights } from './validation'
import { getAllowedSymbols } from '@/lib/universe'
import { generateRealisticMockPortfolio } from './mockPortfolioGenerator'

export class GeminiAdapter implements LLMAdapter {
  private client: GoogleGenerativeAI | null = null
  private maxRetries = 2

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY?.trim()
    if (apiKey) this.client = new GoogleGenerativeAI(apiKey)
  }

  async generatePortfolio(symbols: Symbol[], risk: RiskMode, start: string, end: string, model: LLMModel): Promise<PortfolioWeight[]> {
    if (!this.client) return this.generateMockPortfolio(symbols, risk)

    const allowedSymbols = getAllowedSymbols()
    const systemPrompt = getSystemPrompt(allowedSymbols)
    const userPrompt = getUserPrompt(risk, start, end, allowedSymbols)
    // Model candidates: try multiple IDs to handle API version differences (v1 vs v1beta)
    // const primary = model === 'gemini-1.5-pro' || model === 'gemini-pro'
    //   ? [
    //       'gemini-1.5-pro',
    //       'models/gemini-1.5-pro',
    //       'gemini-1.5-pro-latest',
    //       'models/gemini-1.5-pro-latest',
    //       'gemini-pro',
    //       'gemini-pro-latest',
    //       'gemini-1.5-flash',
    //       'models/gemini-1.5-flash',
    //       'gemini-1.5-flash-latest',
    //       'models/gemini-1.5-flash-latest',
    //     ]
    //   : [
    //       'gemini-1.5-flash',
    //       'models/gemini-1.5-flash',
    //       'gemini-1.5-flash-latest',
    //       'models/gemini-1.5-flash-latest',
    //       'gemini-1.5-pro',
    //       'models/gemini-1.5-pro',
    //       'gemini-1.5-pro-latest',
    //       'models/gemini-1.5-pro-latest',
    //       'gemini-pro',
    //       'gemini-pro-latest',
    //     ]
    const primary = ['gemini-1.5-flash', 'gemini-1.5-flash-latest']
    const prompt = `${systemPrompt}\n\n${userPrompt}`

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        // Try each candidate until one works
        let lastErr: any = null
        for (const candidate of primary) {
          try {
            const gen = this.client.getGenerativeModel({ model: candidate })
            const result = await gen.generateContent({
              contents: [{ role: 'user', parts: [{ text: prompt }]}],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1000,
                responseMimeType: 'application/json',
              },
            })
            const content = result.response.text()
            const parsed = parseLLMResponse(content)
            if (parsed.length > 0) {
              const { weights } = validateAndNormalizeWeights(parsed, allowedSymbols)
              if (weights.length > 0) return weights
            }
            // If reached here, parsing failed; try next candidate
            lastErr = new Error(`Parse failure for model '${candidate}'`)
          } catch (e: any) {
            lastErr = e
            // Continue to next candidate
          }
        }
        // If none succeeded, throw the last error to trigger retry loop
        throw lastErr || new Error('GeminiAdapter: no candidate models succeeded')
      } catch (err: any) {
        const msg = err?.message || String(err)
        if (attempt === 0) {
          console.warn(`GeminiAdapter: attempt ${attempt + 1} failed across candidates [${primary.join(', ')}]:`, msg.substring(0, 300))
        }
        // On final failure, fall back to mock for better UX
        if (attempt === this.maxRetries) {
          console.error('GeminiAdapter: using mock data due to error:', msg.substring(0, 300))
          return this.generateMockPortfolio(symbols, risk)
        }
        await new Promise(r => setTimeout(r, 700))
      }
    }

    return this.generateMockPortfolio(symbols, risk)
  }

  private generateMockPortfolio(symbols: Symbol[], risk: RiskMode): PortfolioWeight[] {
    return generateRealisticMockPortfolio(symbols, risk)
  }
}
