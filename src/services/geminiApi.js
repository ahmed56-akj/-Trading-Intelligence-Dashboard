const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-flash-lite-latest'

export function isGeminiConfigured() {
  return Boolean(API_KEY)
}

function extractJson(text) {
  const cleaned = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  return JSON.parse(cleaned)
}

export async function analyzeWithGemini(prompt) {
  if (!API_KEY) {
    throw new Error('Gemini is not configured. Add VITE_GEMINI_API_KEY to the environment.')
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'You are a cryptocurrency market analysis assistant. Analyze only the supplied market data. Never invent prices, indicators, or events. Use cautious wording. Financial analysis is informational and not guaranteed financial advice.',
          }],
        },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    },
  )

  if (!response.ok) {
    if (response.status === 429) throw new Error('AI analysis is temporarily rate limited. Please try again.')
    throw new Error('Gemini analysis is temporarily unavailable.')
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim()
  if (!text) throw new Error('Gemini returned an empty analysis.')

  try {
    const parsed = extractJson(text)
    if (!parsed || typeof parsed !== 'object') throw new Error()
    return parsed
  } catch {
    throw new Error('Gemini returned an invalid analysis response.')
  }
}
