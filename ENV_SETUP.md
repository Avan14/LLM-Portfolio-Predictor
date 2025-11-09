# Environment Variables Setup Guide

## Quick Start

1. **Create your `.env` file:**
   ```bash
   # On Windows (PowerShell)
   Copy-Item .env.example .env
   
   # On Mac/Linux
   cp .env.example .env
   ```

2. **Open `.env` file and fill in your API keys**

3. **Restart your development server** after making changes

## API Key Formats

### OpenAI API Key
- **Format:** `sk-` followed by 51 characters
- **Example:** `sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
- **Get it from:** https://platform.openai.com/api-keys
- **Required for:** GPT-4o, GPT-3.5-turbo models

### OpenRouter API Key
- **Format:** `sk-or-v1-` followed by alphanumeric characters
- **Example:** `sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
- **Get it from:** https://openrouter.ai/keys
- **Required for:** Multiple LLM providers (Llama, Qwen, Mistral, Claude, etc.)

### Gemini API Key
- **Format:** Alphanumeric string (typically starts with letters)
- **Example:** `AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
- **Get it from:** https://makersuite.google.com/app/apikey
- **Required for:** Gemini Pro, Gemini 1.5 Pro models

### Twelve Data API Key
- **Format:** Alphanumeric string (typically 32 characters)
- **Example:** `abc123def456ghi789jkl012mno345pq`
- **Get it from:** https://twelvedata.com/
- **Required for:** Real-time market data (optional, mock data available)

### Local LLM Endpoint
- **Format:** `http://localhost:PORT/path`
- **Ollama Example:** `http://localhost:11434/api/generate`
- **LM Studio Example:** `http://localhost:1234/v1/chat/completions`
- **Required for:** Running local LLM models

## Configuration Options

### Data Source
Choose where to get market data from:
- `nse_eod` - NSE EOD data (local JSON files, falls back to mock)
- `twelve_data` - Twelve Data API (requires API key)
- `broker` - Broker API (requires API key)
- `mock` - Mock data only

### Cache Settings
- `CHART_CACHE_TTL` - How long to cache chart data (seconds)
- `PREDICTION_CACHE_TTL` - How long to cache predictions (seconds)

### Rate Limiting
- `RATE_LIMIT_REQUESTS_PER_MINUTE` - Limit prediction API calls per IP

## Example .env File

```env
# LLM APIs
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
LOCAL_LLM_ENDPOINT=http://localhost:11434/api/generate

# Data APIs (optional - mock data available)
TWELVE_DATA_API_KEY=your_twelve_data_api_key_here
BROKER_API_KEY=your_broker_api_key_here

# Configuration
DATA_SOURCE=nse_eod
CHART_CACHE_TTL=900
PREDICTION_CACHE_TTL=21600
RATE_LIMIT_REQUESTS_PER_MINUTE=5
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Security Notes

⚠️ **Important:**
- Never commit `.env` file to git
- Never share your API keys publicly
- Use different API keys for development and production
- Rotate your API keys regularly
- Monitor your API usage to avoid unexpected charges

## Testing Without API Keys

The application works in **mock mode** without any API keys:
- Mock data is generated automatically
- LLM adapters return mock portfolios
- Perfect for development and testing

To use mock mode, simply don't set any API keys or set:
```env
DATA_SOURCE=mock
```

## Troubleshooting

### API Key Not Working
1. Check if the key is correct (no extra spaces)
2. Verify the key format matches the expected format
3. Check if the API key has expired
4. Verify your account has sufficient credits/quota

### Local LLM Not Connecting
1. Make sure Ollama/LM Studio is running
2. Check if the port number is correct
3. Verify the endpoint URL format
4. Check firewall settings

### Environment Variables Not Loading
1. Restart your development server
2. Check if the `.env` file is in the root directory
3. Verify variable names match exactly (case-sensitive)
4. Check for syntax errors in `.env` file

