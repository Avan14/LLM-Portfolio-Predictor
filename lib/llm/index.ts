/**
 * LLM adapter factory
 */

import { LLMAdapter, LLMModel } from '@/lib/types'
import { OpenAIAdapter } from './OpenAIAdapter'
import { OpenRouterAdapter } from './OpenRouterAdapter'
import { LocalLlmAdapter } from './LocalLlmAdapter'
import { GeminiAdapter } from './GeminiAdapter'

export function createLLMAdapter(model: LLMModel): LLMAdapter {
  // Choose adapter based on model or configuration
  if (model.startsWith('gpt-')) {
    // GPT-4o, GPT-3.5-turbo use OpenAI adapter
    return new OpenAIAdapter()
  } else if (model.startsWith('gemini')) {
    return new GeminiAdapter()
  } else if (model === 'claude-3') {
    // Claude models typically use OpenRouter
    return new OpenRouterAdapter()
  } else {
    // Try OpenRouter first, fallback to Local
    const openRouterKey = process.env.OPENROUTER_API_KEY
    if (openRouterKey) {
      return new OpenRouterAdapter()
    }
    return new LocalLlmAdapter()
  }
}

export { OpenAIAdapter, OpenRouterAdapter, LocalLlmAdapter, GeminiAdapter }

