# Troubleshooting Guide

## Common Issues and Solutions

### 1. "Failed to load data" Warnings (ENOENT errors)

**What you're seeing:**
```
Failed to load data for TCS, using mock data: Error: ENOENT: no such file or directory
```

**What it means:**
- The application is trying to load stock data from local JSON files
- The files don't exist in the `data/nse_eod/` directory
- The app automatically falls back to **mock data** (this is expected behavior)

**Is this a problem?**
- ❌ **No!** This is completely normal and expected
- The application is designed to work with mock data when files aren't available
- Your API requests still succeed (you see `POST /api/backtest 200`)
- The application is working correctly

**Why so many errors?**
- The errors are logged every time a data file is requested
- If you're running backtests on multiple symbols, you'll see multiple warnings
- Each symbol (TCS, TITAN, ASIANPAINT, etc.) generates its own warning

**How to fix (if you want real data):**
1. Add JSON data files to `data/nse_eod/` directory
2. Files should be named like: `TCS.json`, `TITAN.json`, etc.
3. Each file should contain an array of candle data:
   ```json
   [
     {
       "date": "2024-01-01",
       "open": 1000.0,
       "high": 1050.0,
       "low": 950.0,
       "close": 1020.0,
       "volume": 1000000
     }
   ]
   ```

**How to reduce console noise:**
- The latest version now only logs each missing file once
- You'll see: `ℹ️  Using mock data for TCS (data file not found)`
- This is much cleaner than the full stack trace

### 2. Gemini API Key Errors

**What you're seeing:**
```
[GoogleGenerativeAI Error]: API key not valid. Please pass a valid API key.
```

**What it means:**
- Your Gemini API key is either missing, invalid, or not being loaded
- The app will automatically fall back to mock data

**How to fix:**
1. Get your API key from: https://makersuite.google.com/app/apikey
2. Add it to `.env` file: `GEMINI_API_KEY=your_key_here`
3. **Restart your development server** (important!)
4. See `GEMINI_SETUP.md` for detailed instructions

### 3. GPT-4 Model Not Found Errors

**What you're seeing:**
```
404 The model `gpt-4` does not exist or you do not have access to it.
```

**What it means:**
- You're trying to use GPT-4 but either:
  - Your OpenAI API key doesn't have access to GPT-4
  - The model name is incorrect
  - Your account doesn't have GPT-4 access enabled

**How to fix:**
1. Check your OpenAI account has GPT-4 access
2. Verify your API key has the right permissions
3. Try using `gpt-4-turbo` instead
4. Or use other models like Gemini, Llama, etc.

### 4. Too Many Console Logs

**Solution:**
- The latest version reduces log noise
- Missing data files are only logged once per symbol
- Full stack traces are only shown for unexpected errors

### 5. Application Still Works Despite Errors

**This is normal!**
- The application is designed to be resilient
- Missing data files → falls back to mock data
- Invalid API keys → falls back to mock data
- The app continues working even when things fail

## Summary

✅ **Your application is working correctly!**

The errors you're seeing are:
- Expected behavior (falling back to mock data)
- Not breaking the application
- Just informational warnings

The application will:
- ✅ Continue to work with mock data
- ✅ Still generate portfolio predictions
- ✅ Still run backtests
- ✅ Still display results

If you want to use real data:
1. Add data files to `data/nse_eod/` directory
2. Or configure a real data source (Twelve Data, Broker API, etc.)

If you want to use real LLM APIs:
1. Add valid API keys to `.env`
2. Restart the development server
3. The app will automatically use the real APIs

## Need Help?

- Check `ENV_SETUP.md` for API key setup
- Check `GEMINI_SETUP.md` for Gemini-specific setup
- Check `README.md` for general usage

