import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_CONFIG } from '../config/geminiConfig';


// Initialize Gemini AI Hello
const genAI = new GoogleGenerativeAI(GEMINI_CONFIG.API_KEY);

class GeminiService {
  constructor() {
    this.model = genAI.getGenerativeModel({ 
      model: GEMINI_CONFIG.MODEL,
      generationConfig: GEMINI_CONFIG.GENERATION_CONFIG,
      safetySettings: GEMINI_CONFIG.SAFETY_SETTINGS
    });
  }

  /**
   * Generate product description using Gemini
   * @param {Object} product - Product object with name, category, price, etc.
   * @returns {Promise<string>} Generated description
   */
  async generateProductDescription(product) {
    try {
      const prompt = `Generate a compelling e-commerce product description for a ${product.category} item named "${product.name}" priced at ₹${product.price}. 
      
      The description should be:
      - 2-3 sentences long
      - Engaging and persuasive
      - Highlight key features and benefits
      - Include style and quality aspects
      - Use a professional but friendly tone
      
      Product details:
      - Name: ${product.name}
      - Category: ${product.category}
      - Price: ₹${product.price}
      - Gender: ${product.gender || 'unisex'}
      - Size: ${product.size || 'various sizes'}
      
      Generate only the description text, no additional formatting.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating product description:', error);
      return this.getFallbackDescription(product);
    }
  }

  /**
   * Generate garment description for virtual try-on
   * @param {string} garmentName - Name of the garment
   * @param {string} category - Category of the garment
   * @param {string} color - Color of the garment
   * @returns {Promise<string>} Generated description
   */
  async generateGarmentDescription(garmentName, category, color = '') {
    try {
      const prompt = `Generate a detailed description for a ${category} garment named "${garmentName}"${color ? ` in ${color} color` : ''} for virtual try-on purposes.
      
      The description should:
      - Be 1-2 sentences
      - Focus on visual characteristics (style, fit, design)
      - Include material and texture hints
      - Be suitable for AI image generation
      - Use descriptive fashion terminology
      
      Generate only the description text.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating garment description:', error);
      return `${garmentName} - A stylish ${category} perfect for virtual try-on`;
    }
  }

  /**
   * Generate personalized product recommendations
   * @param {Array} userPreferences - User's style preferences
   * @param {Array} availableProducts - Available products
   * @param {number} limit - Number of recommendations
   * @returns {Promise<Array>} Recommended product IDs
   */
  async generateRecommendations(userPreferences, availableProducts, limit = 5) {
    try {
      const prompt = `Based on the user's preferences: ${JSON.stringify(userPreferences)}, 
      recommend ${limit} products from this catalog: ${JSON.stringify(availableProducts.map(p => ({ id: p.id, name: p.name, category: p.category, price: p.price })))}.
      
      Return only a JSON array of product IDs that best match the user's preferences.
      Example: ["product1", "product2", "product3"]`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();
      
      // Try to parse JSON response
      try {
        const recommendations = JSON.parse(text);
        return Array.isArray(recommendations) ? recommendations : [];
      } catch (parseError) {
        console.error('Error parsing recommendations:', parseError);
        return [];
      }
    } catch (error) {
      console.error('Error generating recommendations:', error);
      return [];
    }
  }

  /**
   * Generate style advice or fashion tips
   * @param {string} occasion - Occasion or context
   * @param {string} userStyle - User's style preferences
   * @returns {Promise<string>} Style advice
   */
  async generateStyleAdvice(occasion, userStyle = '') {
    try {
      const prompt = `Provide fashion advice for ${occasion}${userStyle ? ` for someone with ${userStyle} style preferences` : ''}.
      
      The advice should be:
      - 2-3 sentences
      - Practical and actionable
      - Include specific styling tips
      - Be encouraging and positive
      
      Generate only the advice text.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating style advice:', error);
      return `For ${occasion}, consider choosing pieces that make you feel confident and comfortable.`;
    }
  }

  /**
   * Fallback description generator
   * @param {Object} product - Product object
   * @returns {string} Fallback description
   */
  getFallbackDescription(product) {
    return `${product.name} is a premium ${product.category} that combines style and quality. Perfect for adding a touch of elegance to your wardrobe, this piece offers great value at ₹${product.price}.`;
  }

  /**
   * Generate outfit suggestions
   * @param {string} baseItem - The main clothing item
   * @param {string} occasion - Occasion for the outfit
   * @returns {Promise<string>} Outfit suggestion
   */
  async generateOutfitSuggestion(baseItem, occasion) {
    try {
      const prompt = `Suggest a complete outfit based on this ${baseItem} for ${occasion}.
      
      Include:
      - Complementary pieces
      - Accessories
      - Color coordination tips
      - Style notes
      
      Keep it concise (2-3 sentences) and practical.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Error generating outfit suggestion:', error);
      return `Pair your ${baseItem} with complementary accessories and colors that suit the ${occasion} setting.`;
    }
  }
}

// Export singleton instance
export default new GeminiService();
