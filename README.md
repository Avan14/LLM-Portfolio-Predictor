# FirSeKam - LLM Portfolio Visualizer

A Next.js 14+ application that visualizes LLM-generated stock portfolios based on investor risk appetite. This demo site allows users to search for stock symbols, view price charts, and generate AI-powered portfolio predictions with backtest metrics.

## Features

- **Public Landing Page**: Symbol search with interactive price charts supporting multiple timeframes (1D, 1W, 1M, 3M, 1Y, ALL)
- **AI Predictions Panel**: Select from multiple LLM models (GPT-4o, GPT-3.5-turbo, Gemini, Llama, Qwen, Mistral, Claude) to generate portfolio recommendations
- **Risk Modes**: Three risk profiles - Low, Balanced, and High
- **Backtest Results**: Comprehensive metrics including cumulative return, volatility, beta, Sharpe ratio, and max drawdown
- **Caching**: Intelligent caching for chart data and prediction results
- **Error Handling**: Graceful error handling with retry mechanisms and offline fallbacks

## Tech Stack

- **Framework**: Next.js 14+ with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + Headless UI
- **Charts**: Recharts
- **Testing**: Vitest
- **Caching**: LRU Cache (in-memory, Redis-ready)

## Project Structure

```
LLMPortfolioPredictor/
├── app/
│   ├── api/
│   │   ├── chart/route.ts          # Chart data API
│   │   ├── predict/route.ts        # LLM prediction API
│   │   ├── universe/route.ts       # Universe symbols API
│   │   └── backtest/route.ts       # Backtest calculation API
│   ├── layout.tsx                  # Root layout
│   ├── page.tsx                    # Landing page
│   └── globals.css                 # Global styles
├── components/
│   ├── ChartCard.tsx               # Price chart component
│   ├── PredictionsPanel.tsx        # AI predictions panel
│   ├── MetricsStrip.tsx            # Backtest metrics display
│   ├── WeightsBar.tsx              # Portfolio weights visualization
│   └── SymbolSearch.tsx            # Symbol search component
├── lib/
│   ├── types.ts                    # TypeScript types
│   ├── cache.ts                    # Caching layer
│   ├── universe.ts                 # Universe management
│   ├── rate-limit.ts               # Rate limiting
│   ├── data/
│   │   └── adapters/
│   │       ├── NseEodAdapter.ts    # NSE EOD data adapter
│   │       ├── TwelveDataAdapter.ts # Twelve Data adapter (mock)
│   │       ├── BrokerAdapter.ts    # Broker adapter (mock)
│   │       └── index.ts            # Adapter factory
│   ├── llm/
│   │   ├── OpenAIAdapter.ts        # OpenAI adapter
│   │   ├── OpenRouterAdapter.ts    # OpenRouter adapter
│   │   ├── LocalLlmAdapter.ts      # Local LLM adapter (Ollama, etc.)
│   │   ├── prompts.ts              # Prompt templates
│   │   ├── validation.ts           # Weight validation
│   │   └── index.ts                # LLM adapter factory
│   └── backtest/
│       ├── metrics.ts              # Backtest metrics calculations
│       ├── portfolio.ts            # Portfolio calculations
│       ├── index.ts                # Backtest runner
│       └── __tests__/              # Unit tests
├── data/
│   └── fixtures/                   # Sample data files
└── public/                         # Static assets
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- (Optional) API keys for OpenAI, OpenRouter, or Twelve Data

### Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure the following:
   ```env
   # LLM API Keys (at least one required for predictions)
   OPENAI_API_KEY=your_openai_api_key_here
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   LOCAL_LLM_ENDPOINT=http://localhost:11434/api/generate

   # Data source configuration
   DATA_SOURCE=nse_eod  # Options: nse_eod, twelve_data, broker, mock

   # Cache TTL (in seconds)
   CHART_CACHE_TTL=900
   PREDICTION_CACHE_TTL=21600

   # Rate limiting
   RATE_LIMIT_REQUESTS_PER_MINUTE=5
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser** and navigate to `http://localhost:3000`

## Configuration

### Data Sources

The application supports multiple data source adapters:

1. **NSE EOD Adapter** (default): Reads from local JSON files in `./data/nse_eod/`
   - Place symbol data files as `SYMBOL.json` (e.g., `RELIANCE.json`)
   - Place index data as `index_NIFTY50.json`
   - Falls back to mock data if files don't exist

2. **Twelve Data Adapter**: Uses Twelve Data API (mock implementation)
   - Set `DATA_SOURCE=twelve_data`
   - Configure `TWELVE_DATA_API_KEY` in `.env`

3. **Broker Adapter**: Uses broker API (mock implementation)
   - Set `DATA_SOURCE=broker`
   - Configure `BROKER_API_KEY` in `.env`

4. **Mock Data**: Generated mock data for development
   - Set `DATA_SOURCE=mock` or use NSE EOD adapter without data files

### LLM Providers

1. **OpenAI**: Uses GPT-4o and GPT-3.5-turbo models
   - Set `OPENAI_API_KEY` in `.env`
   - Automatically selected for `gpt-4o` and `gpt-3.5-turbo` models

2. **OpenRouter**: Multi-provider LLM API
   - Set `OPENROUTER_API_KEY` in `.env`
   - Supports various models (Llama, Qwen, Mistral, Claude)

3. **Gemini**: Google's Gemini models
   - Set `GEMINI_API_KEY` in `.env`
   - Supports Gemini Pro and Gemini 1.5 Pro models

4. **Local LLM**: For Ollama, LM Studio, etc.
   - Set `LOCAL_LLM_ENDPOINT` in `.env`
   - Default: `http://localhost:11434/api/generate`

### Switching Between Mock and Live Data

**For Mock Data (Default)**:
- No API keys required
- NSE EOD adapter will generate mock data automatically
- LLM adapters will return mock portfolios

**For Live Data**:
1. Set up API keys in `.env`
2. For NSE EOD: Place data files in `./data/nse_eod/`
3. For LLM predictions: Configure at least one LLM provider

## Usage

### Viewing Charts

1. Enter a symbol in the search box (e.g., `RELIANCE`)
2. Select a timeframe using the tabs (1D, 1W, 1M, 3M, 1Y, ALL)
3. Click the refresh icon to reload data
4. If data fails to load, click "Retry" in the error overlay

### Generating Predictions

1. Select a risk mode (Low, Balanced, High)
2. Check one or more LLM models
3. Set the backtest date range
4. Click "Get Predictions (N models)"
5. View portfolio weights, metrics, and equity curve for each model

### Understanding Metrics

- **Cumulative Return**: Total return over the backtest period
- **Annualized Volatility**: Standard deviation of returns (annualized)
- **Beta**: Sensitivity to benchmark movements
- **Sharpe Ratio**: Risk-adjusted return measure
- **Max Drawdown**: Largest peak-to-trough decline

## Testing

Run tests with Vitest:

```bash
npm run test
# or
yarn test
# or
pnpm test
```

Watch mode:

```bash
npm run test:watch
```

Test files are located in `lib/backtest/__tests__/` and `lib/llm/__tests__/`.

## API Endpoints

### GET /api/chart
Returns chart data for a symbol.

**Query Parameters**:
- `symbol`: Stock symbol (required)
- `tf`: Timeframe (1D, 1W, 1M, 3M, 1Y, ALL)
- `range`: Optional range parameter

**Response**:
```json
{
  "symbol": "RELIANCE",
  "timeframe": "1M",
  "candles": [
    {
      "date": "2024-01-01",
      "open": 1000.0,
      "high": 1050.0,
      "low": 950.0,
      "close": 1020.0,
      "volume": 1000000
    }
  ],
  "lastUpdated": "2024-01-01T00:00:00.000Z"
}
```

### POST /api/predict
Generates portfolio predictions from LLMs.

**Request Body**:
```json
{
  "symbols": ["RELIANCE", "TCS"],
  "risk": "balanced",
  "models": ["gpt-4", "llama-3"],
  "start": "2024-01-01",
  "end": "2024-12-31"
}
```

**Response**:
```json
{
  "results": [
    {
      "model": "gpt-4",
      "status": "success",
      "weights": [
        { "ticker": "RELIANCE", "weight": 0.12 },
        { "ticker": "TCS", "weight": 0.11 }
      ],
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  ],
  "cached": false,
  "cacheKey": "predict:12345"
}
```

### GET /api/universe
Returns allowed symbols and last refresh timestamp.

**Response**:
```json
{
  "symbols": ["RELIANCE", "TCS", "HDFCBANK"],
  "lastRefresh": "2024-01-01T00:00:00.000Z"
}
```

### POST /api/backtest
Runs backtest calculations for a portfolio.

**Request Body**:
```json
{
  "weights": [
    { "ticker": "RELIANCE", "weight": 0.5 },
    { "ticker": "TCS", "weight": 0.5 }
  ],
  "start": "2024-01-01",
  "end": "2024-12-31"
}
```

**Response**:
```json
{
  "metrics": {
    "cumulativeReturn": 0.15,
    "annualizedVolatility": 0.20,
    "beta": 1.05,
    "sharpeRatio": 0.75,
    "maxDrawdown": 0.10
  },
  "equityCurve": [
    { "date": "2024-01-01", "value": 1.0 },
    { "date": "2024-01-02", "value": 1.05 }
  ],
  "weights": [...],
  "model": "gpt-4"
}
```

## Caching

- **Chart Data**: Cached for 15 minutes (configurable via `CHART_CACHE_TTL`)
- **Predictions**: Cached for 6 hours (configurable via `PREDICTION_CACHE_TTL`)
- **Cache Headers**: Responses include `X-Cache` header (HIT/MISS)

## Rate Limiting

- **Default**: 5 requests per minute per IP
- **Configurable**: Via `RATE_LIMIT_REQUESTS_PER_MINUTE` in `.env`
- **Headers**: Rate limit info in response headers (`X-RateLimit-*`)

## Security

- API keys are read server-side only (never exposed to client)
- Rate limiting on prediction API
- Input validation for symbols and weights
- JSON schema enforcement for LLM responses

## Development

### Adding New Data Adapters

1. Create a new adapter class implementing `DataAdapter` interface
2. Add it to `lib/data/adapters/index.ts`
3. Update `DATA_SOURCE` environment variable

### Adding New LLM Adapters

1. Create a new adapter class implementing `LLMAdapter` interface
2. Add it to `lib/llm/index.ts`
3. Update model selection logic

### Customizing Prompts

Edit `lib/llm/prompts.ts` to customize system and user prompts for different risk modes.

## Troubleshooting

### Charts Not Loading
- Check if data files exist in `./data/nse_eod/`
- Verify symbol is in the allowed universe
- Check browser console for errors
- Try refreshing or using a different timeframe

### Predictions Failing
- Verify API keys are set correctly
- Check rate limiting (429 errors)
- Review LLM adapter logs
- Try a different model or risk mode

### Backtest Errors
- Ensure date range is valid
- Check if benchmark data is available
- Verify stock data exists for all symbols in portfolio

## License

This project is for educational purposes only. Not intended for production use without proper testing and security review.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## Acknowledgments

- Next.js team for the excellent framework
- Recharts for charting capabilities
- Headless UI for accessible components
- All LLM providers for their APIs

