# Gemini API Setup Guide

## Quick Fix for "API key not valid" Error

If you're seeing errors like:
```
[GoogleGenerativeAI Error]: API key not valid. Please pass a valid API key.
```

Follow these steps:

### 1. Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key" or "Get API Key"
4. Copy your API key (it should start with `AIzaSy...`)

### 2. Add API Key to .env File

1. Open the `.env` file in the root directory of your project
2. Add or update this line:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```
3. **Important**: 
   - Remove any quotes around the key
   - No spaces before or after the `=`
   - Make sure there are no extra spaces in the key itself

### 3. Verify .env File Format

Your `.env` file should look like this:
```env
GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**Common mistakes:**
- ❌ `GEMINI_API_KEY="AIzaSy..."` (don't use quotes)
- ❌ `GEMINI_API_KEY = AIzaSy...` (no spaces around =)
- ❌ `GEMINI_API_KEY= AIzaSy...` (no space after =)

### 4. Restart Your Development Server

**This is critical!** Environment variables are only loaded when the server starts.

1. Stop your development server (Ctrl+C)
2. Start it again:
   ```bash
   npm run dev
   ```

### 5. Test Your Setup

The application will now:
- Use your Gemini API key if it's valid
- Automatically fall back to mock data if the key is invalid (for better UX)

## Troubleshooting

### Still Getting "API key not valid" Error?

1. **Check the key is correct:**
   - Make sure you copied the entire key
   - Verify there are no extra characters or spaces
   - Try generating a new key from Google AI Studio

2. **Verify the key is in .env:**
   ```powershell
   # In PowerShell
   Get-Content .env | Select-String "GEMINI_API_KEY"
   ```

3. **Check the key format:**
   - Should start with `AIzaSy`
   - Should be about 39 characters long
   - Should not have any spaces or quotes

4. **Restart the server:**
   - Make sure you completely stopped and restarted the dev server
   - Environment variables are only loaded on server start

5. **Check server logs:**
   - Look for warnings like: "GeminiAdapter: GEMINI_API_KEY not set"
   - This means the key isn't being read from .env

### Using Mock Data (No API Key)

If you don't have a Gemini API key or want to test without it:
- Simply don't set `GEMINI_API_KEY` in your .env file
- The application will automatically use mock data
- You'll still see portfolio predictions, but they'll be generated locally

## Need Help?

- Check the main [ENV_SETUP.md](./ENV_SETUP.md) file for more details
- Verify your API key works: https://makersuite.google.com/app/apikey
- Make sure you've restarted your development server after adding the key

