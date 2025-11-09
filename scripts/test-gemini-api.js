/**
 * Simple script to test Gemini API key
 * Run with: node scripts/test-gemini-api.js
 */

require('dotenv').config({ path: '.env' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY?.trim();

if (!apiKey) {
  console.error('❌ GEMINI_API_KEY is not set in .env file');
  console.log('\nTo fix this:');
  console.log('1. Create a .env file in the root directory');
  console.log('2. Add: GEMINI_API_KEY=your_api_key_here');
  console.log('3. Get your API key from: https://makersuite.google.com/app/apikey');
  process.exit(1);
}

console.log('✅ GEMINI_API_KEY found');
console.log(`   Key length: ${apiKey.length} characters`);
console.log(`   Key starts with: ${apiKey.substring(0, 10)}...`);

try {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  
  console.log('\n🧪 Testing API connection...');
  
  model.generateContent('Say "Hello, API test successful!" in one sentence.')
    .then(result => {
      const response = result.response;
      const text = response.text();
      console.log('✅ API call successful!');
      console.log(`   Response: ${text}`);
      console.log('\n✅ Your Gemini API key is working correctly!');
    })
    .catch(error => {
      console.error('❌ API call failed:');
      console.error(`   Error: ${error.message}`);
      
      if (error.message.includes('API key') || error.message.includes('invalid')) {
        console.log('\n💡 Tips to fix:');
        console.log('1. Verify your API key is correct');
        console.log('2. Check for extra spaces or quotes in .env file');
        console.log('3. Make sure the key is from: https://makersuite.google.com/app/apikey');
        console.log('4. Restart your development server after updating .env');
      }
      process.exit(1);
    });
} catch (error) {
  console.error('❌ Failed to initialize Gemini client:');
  console.error(`   Error: ${error.message}`);
  process.exit(1);
}

