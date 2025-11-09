/**
 * Circular Data Visualization Component
 * Radial visualization with data points and indicators
 */

'use client'

import { useState } from 'react'

interface Indicator {
  name: string
  bin: number
  maxBin: number
  color: 'green' | 'red'
  angle: number
  radius: number
}

interface CircularDataVizProps {
  indicators: Indicator[]
}

export default function CircularDataViz({ indicators }: CircularDataVizProps) {
  const [hoveredIndicator, setHoveredIndicator] = useState<number | null>(null)

  const centerX = 150
  const centerY = 150
  const baseRadius = 50

  const getPosition = (angle: number, radius: number) => {
    const rad = (angle * Math.PI) / 180
    return {
      x: centerX + radius * Math.cos(rad),
      y: centerY + radius * Math.sin(rad),
    }
  }

  // Generate background dots
  const backgroundDots = []
  for (let ring = 1; ring <= 5; ring++) {
    const radius = baseRadius + ring * 15
    const dotsInRing = 20 + ring * 5
    for (let i = 0; i < dotsInRing; i++) {
      const angle = (360 / dotsInRing) * i
      backgroundDots.push({ angle, radius, ring })
    }
  }

  return (
    <div className="glass-effect rounded-2xl p-6 border border-navy-800 relative overflow-hidden">
      {/* Vibrant background gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
      <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white mb-1 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Key Indicators
            </h3>
            <p className="text-sm text-gray-400">Real-time market analysis metrics</p>
          </div>
        </div>
        
        <div className="relative w-full h-80 flex items-center justify-center">
          <svg width="100%" height="100%" viewBox="0 0 300 300" className="absolute">
            {/* Animated background dots with glow */}
            {backgroundDots.map((dot, index) => {
              const pos = getPosition(dot.angle, dot.radius)
              const opacity = 0.4 - dot.ring * 0.06
              const pulse = (Date.now() / 1000 + index * 0.1) % 2
              return (
                <circle
                  key={`bg-${index}`}
                  cx={pos.x}
                  cy={pos.y}
                  r={pulse > 1 ? "2.5" : "2"}
                  fill="rgba(147, 197, 253, 0.4)"
                  opacity={opacity + (pulse > 1 ? 0.2 : 0)}
                  className="transition-all duration-1000"
                >
                  <animate
                    attributeName="r"
                    values="2;2.5;2"
                    dur="3s"
                    repeatCount="indefinite"
                    begin={`${index * 0.1}s`}
                  />
                </circle>
              )
            })}
            
            {/* Central glow effect */}
            <defs>
              <radialGradient id="centerGlow">
                <stop offset="0%" stopColor="rgba(147, 197, 253, 0.3)" />
                <stop offset="100%" stopColor="rgba(147, 197, 253, 0)" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <filter id="strongGlow">
                <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <circle cx={centerX} cy={centerY} r="30" fill="url(#centerGlow)" />
          </svg>
          
          <svg width="100%" height="100%" viewBox="0 0 300 300" className="absolute z-10">

          {/* Indicator dots and lines */}
          {indicators.map((indicator, index) => {
            const pos = getPosition(indicator.angle, indicator.radius)
            const labelOffset = 45
            const labelAngle = indicator.angle
            const labelRad = (labelAngle * Math.PI) / 180
            const labelX = pos.x + labelOffset * Math.cos(labelRad)
            const labelY = pos.y + labelOffset * Math.sin(labelRad)
            
            // Calculate text width approximation (rough estimate: 6px per character)
            const textWidth = Math.max(indicator.name.length * 6, 60)
            const boxWidth = textWidth + 16
            const boxHeight = 36

            return (
              <g key={index}>
                {/* Line from dot to label */}
                <line
                  x1={pos.x}
                  y1={pos.y}
                  x2={labelX}
                  y2={labelY}
                  stroke={indicator.color === 'green' ? '#10b981' : '#ef4444'}
                  strokeWidth="1.5"
                  opacity="0.6"
                  strokeDasharray="4,4"
                />
                
                {/* Indicator dot with glow */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="5"
                  fill={indicator.color === 'green' ? '#10b981' : '#ef4444'}
                  opacity="0.3"
                  className="cursor-pointer"
                />
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="4"
                  fill={indicator.color === 'green' ? '#10b981' : '#ef4444'}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndicator(index)}
                  onMouseLeave={() => setHoveredIndicator(null)}
                />

                {/* Label box */}
                <g>
                  <rect
                    x={labelX - boxWidth / 2}
                    y={labelY - boxHeight / 2}
                    width={boxWidth}
                    height={boxHeight}
                    rx="6"
                    fill={indicator.color === 'green' ? 'rgba(16, 185, 129, 0.95)' : 'rgba(239, 68, 68, 0.95)'}
                    stroke={indicator.color === 'green' ? '#10b981' : '#ef4444'}
                    strokeWidth="1.5"
                    className="cursor-pointer"
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
                    onMouseEnter={() => setHoveredIndicator(index)}
                    onMouseLeave={() => setHoveredIndicator(null)}
                  />
                  <text
                    x={labelX}
                    y={labelY - 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="white"
                    className="pointer-events-none"
                  >
                    {indicator.name.length > 20 ? indicator.name.substring(0, 17) + '...' : indicator.name}
                  </text>
                  <text
                    x={labelX}
                    y={labelY + 10}
                    textAnchor="middle"
                    fontSize="9"
                    fill="white"
                    opacity="0.95"
                    className="pointer-events-none"
                  >
                    Bin {indicator.bin}/{indicator.maxBin}
                  </text>
                </g>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex gap-6 justify-center mt-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></div>
          <span className="text-gray-300 font-medium">Positive</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50"></div>
          <span className="text-gray-300 font-medium">Negative</span>
        </div>
      </div>
      
      {/* Help button */}
      <div className="flex justify-end mt-4">
        <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-medium transition-colors shadow-lg shadow-blue-500/50">
          <span>?</span>
          <span>Help</span>
        </button>
      </div>
    </div>
    </div>
  )
}

