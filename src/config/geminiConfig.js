// Gemini API Configuration
export const GEMINI_CONFIG = {
  // Replace with your actual Gemini API key
  API_KEY: process.env.REACT_APP_GEMINI_API_KEY || 'AIzaSyBgsSN9j_06YyDu4WmXyqMm9ZkhfJZDx1k',
  
  // Model configuration
  MODEL: 'gemini-1.5-flash',
  
  // Generation settings
  GENERATION_CONFIG: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 1024,
  },
  
  // Safety settings
  SAFETY_SETTINGS: [
    {
      category: "HARM_CATEGORY_HARASSMENT",
      threshold: "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
      category: "HARM_CATEGORY_HATE_SPEECH",
      threshold: "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
      category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
      threshold: "BLOCK_MEDIUM_AND_ABOVE"
    },
    {
      category: "HARM_CATEGORY_DANGEROUS_CONTENT",
      threshold: "BLOCK_MEDIUM_AND_ABOVE"
    }
  ]
};

// Instructions for setting up Gemini API key:
// 1. Go to https://makersuite.google.com/app/apikey
// 2. Create a new API key
// 3. Copy the API key
// 4. Create a .env file in the root directory
// 5. Add: REACT_APP_GEMINI_API_KEY=your_actual_api_key_here
// 6. Restart your development server
