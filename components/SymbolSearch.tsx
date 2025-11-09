/**
 * Symbol Search Component
 */

'use client'

import { useState, useEffect } from 'react'
import { getAllowedSymbols } from '@/lib/universe'

interface SymbolSearchProps {
  value: string
  onChange: (symbol: string) => void
}

export default function SymbolSearch({ value, onChange }: SymbolSearchProps) {
  const [symbols, setSymbols] = useState<string[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)

  useEffect(() => {
    // Fetch allowed symbols
    fetch('/api/universe')
      .then((res) => res.json())
      .then((data) => {
        setSymbols(data.symbols || [])
      })
      .catch((err) => {
        console.error('Error fetching symbols:', err)
        // Fallback to client-side symbols
        setSymbols(getAllowedSymbols())
      })
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.toUpperCase()
    onChange(input)

    if (input.length > 0) {
      const filtered = symbols.filter((s) => s.startsWith(input)).slice(0, 10)
      setSuggestions(filtered)
      setShowSuggestions(true)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleSelectSymbol = (symbol: string) => {
    onChange(symbol)
    setShowSuggestions(false)
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={() => {
          if (value.length > 0) {
            setShowSuggestions(true)
          }
        }}
        onBlur={() => {
          // Delay to allow click on suggestion
          setTimeout(() => setShowSuggestions(false), 200)
        }}
        placeholder="Enter symbol (e.g., RELIANCE)"
        className="w-full px-4 py-2 bg-navy-900 border border-navy-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 glass-effect border border-navy-700 text-gray-300 rounded-lg shadow-xl max-h-60 overflow-auto">
          {suggestions.map((symbol) => (
            <button
              key={symbol}
              onClick={() => handleSelectSymbol(symbol)}
              className="w-full px-4 py-2 text-left hover:bg-navy-800 focus:bg-navy-800 focus:outline-none transition-colors"
            >
              {symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

