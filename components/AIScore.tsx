/**
 * AI Score Component
 * Circular AI Score visualization with recommendation
 */

'use client'

import { useEffect, useState } from 'react'

interface AIScoreProps {
  score: number // 0-10
  recommendation: 'Buy' | 'Hold' | 'Sell'
  model: string
}

export default function AIScore({ score, recommendation, model }: AIScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const percentage = (score / 10) * 100
  const circumference = 2 * Math.PI * 45 // radius = 45
  const offset = circumference - (percentage / 100) * circumference

  useEffect(() => {
    // Animate score from 0 to target
    const duration = 1500
    const steps = 60
    const increment = score / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= score) {
        setAnimatedScore(score)
        clearInterval(timer)
      } else {
        setAnimatedScore(current)
      }
    }, duration / steps)

    return () => clearInterval(timer)
  }, [score])

  const getRecommendationColor = () => {
    switch (recommendation) {
      case 'Buy':
        return 'text-green-400'
      case 'Hold':
        return 'text-yellow-400'
      case 'Sell':
        return 'text-red-400'
    }
  }

  const getScoreColor = () => {
    if (score >= 7) return 'text-green-400'
    if (score >= 4) return 'text-yellow-400'
    return 'text-red-400'
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 glass-effect rounded-2xl border border-navy-800">
      <div className="text-sm text-gray-400 mb-2 uppercase tracking-wide">{model}</div>
      <div className="relative w-32 h-32 mb-4">
        <svg className="transform -rotate-90 w-32 h-32">
          {/* Background circle */}
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke="rgba(36, 59, 83, 0.5)"
            strokeWidth="8"
            fill="none"
          />
          {/* Animated progress circle */}
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke={score >= 7 ? '#10b981' : score >= 4 ? '#eab308' : '#ef4444'}
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - ((animatedScore / 10) * circumference)}
            strokeLinecap="round"
            className="transition-all duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor()}`}>
              {Math.round(animatedScore)}
            </div>
          </div>
        </div>
      </div>
      <div className={`text-xl font-semibold ${getRecommendationColor()}`}>
        {recommendation}
      </div>
      <div className="text-xs text-gray-500 mt-2">AI Score</div>
    </div>
  )
}

