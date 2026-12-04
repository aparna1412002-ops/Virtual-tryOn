// Test script for Gemini API
const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = 'AIzaSyC09eKPX2F95izzgkY5flsJIAH2AZWJg28';
const genAI = new GoogleGenerativeAI(API_KEY, {
  apiVersion: 'v1'
});

async function testGemini() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const result = await model.generateContent("Hello, can you respond with 'Gemini API is working!'");
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ Gemini API Test Successful!');
    console.log('Response:', text);
  } catch (error) {
    console.error('❌ Gemini API Test Failed:', error.message);
  }
}

testGemini();
