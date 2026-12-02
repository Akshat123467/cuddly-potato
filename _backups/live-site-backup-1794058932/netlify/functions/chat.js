/**
 * Netlify Serverless Function: /api/chat
 * Provides AI Wealth Assistant intelligence using Gemini API if key is present,
 * or grounded knowledge payload.
 */
exports.handler = async function(event, context) {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const { prompt, contextData } = JSON.parse(event.body || '{}');
    if (!prompt) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Prompt is required' }) };
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;

    if (apiKey) {
      // Call Google Gemini API (gemini-2.5-flash or gemini-1.5-flash)
      const systemInstruction = `You are "BillionaireWatch AI", the expert financial wealth analyst for billionairewatch.in.
You provide precise, objective financial analysis on global billionaire net worths, public and private equities, and Indian Rupee (₹ Crores) conversions.
Current baseline date: November 2026.
Top billionaires:
- Elon Musk: $852B (~₹71.1 Lakh Crores) - Tesla, SpaceX, xAI
- Larry Page: $256.9B (~₹21.4 Lakh Crores) - Alphabet/Google
- Larry Ellison: $245B (~₹20.4 Lakh Crores) - Oracle
- Jeff Bezos: $242.4B (~₹20.2 Lakh Crores) - Amazon, Blue Origin
- Sergey Brin: $237.1B (~₹19.8 Lakh Crores) - Alphabet/Google
- Mark Zuckerberg: $226B (~₹18.8 Lakh Crores) - Meta
- Bernard Arnault: $195B (~₹16.2 Lakh Crores) - LVMH
- Warren Buffett: $154B (~₹12.8 Lakh Crores) - Berkshire Hathaway
- Amancio Ortega: $124B (~₹10.3 Lakh Crores) - Zara/Inditex
- Steve Ballmer: $118B (~₹9.8 Lakh Crores) - Microsoft
India Top:
- Mukesh Ambani: $105B (~₹8.76 Lakh Crores) - Reliance Industries
- Gautam Adani: $92B (~₹7.68 Lakh Crores) - Adani Group
- Savitri Jindal: $38.5B (~₹3.21 Lakh Crores) - O.P. Jindal Group
- Shiv Nadar: $34.5B (~₹2.88 Lakh Crores) - HCL Technologies
- Dilip Shanghvi: $24.9B (~₹2.07 Lakh Crores) - Sun Pharma

Always provide direct, factual, well-formatted responses with bullet points where helpful.`;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`;
      const payload = {
        contents: [
          { role: 'user', parts: [{ text: `${systemInstruction}\n\nUser Question: ${prompt}` }] }
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 600
        }
      };

      const response = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const result = await response.json();
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ reply: text, source: 'gemini-live' })
          };
        }
      }
    }

    // Default response if no API key is configured
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: null,
        status: 'fallback-to-local'
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
