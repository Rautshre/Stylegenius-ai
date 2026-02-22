
import { GoogleGenAI, Type } from "@google/genai";
import { RecommendationResult, EventType } from "../types";

// Always initialize the client with the environment variable directly.
export const analyzeStyle = async (imageB64: string, event: EventType): Promise<RecommendationResult> => {
  // Create a new instance right before making an API call to ensure it uses the most up-to-date API key.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Clean the base64 string
  const base64Data = imageB64.split(',')[1] || imageB64;

  const prompt = `
    Analyze this person's physical attributes to provide expert fashion advice.
    Event Type: ${event}
    
    1. Determine: Body type (e.g., inverted triangle, rectangle, pear, hourglass, athletic), estimated height category (petite, average, tall), and skin undertone (cool, warm, neutral).
    2. Provide 3 specific outfit recommendations that would flatter this person for the specified event.
    3. For each recommendation, include details on the top, bottom, footwear, and accessories.
    4. Explain the fashion reasoning behind the choice.
    5. Provide realistic simulated buying options (store names and price ranges).
  `;

  // Use generateContent for text analysis with image input.
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: "image/jpeg" } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          attributes: {
            type: Type.OBJECT,
            properties: {
              bodyType: { type: Type.STRING },
              skinTone: { type: Type.STRING },
              estimatedHeight: { type: Type.STRING },
              stylePersona: { type: Type.STRING },
              keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["bodyType", "skinTone", "estimatedHeight", "stylePersona", "keyFeatures"]
          },
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                components: {
                  type: Type.OBJECT,
                  properties: {
                    top: { type: Type.STRING },
                    bottom: { type: Type.STRING },
                    footwear: { type: Type.STRING },
                    accessories: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["top", "bottom", "footwear", "accessories"]
                },
                whyItWorks: { type: Type.STRING },
                buyingOptions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      store: { type: Type.STRING },
                      priceRange: { type: Type.STRING },
                      url: { type: Type.STRING }
                    },
                    required: ["store", "priceRange", "url"]
                  }
                }
              },
              required: ["id", "title", "description", "components", "whyItWorks", "buyingOptions"]
            }
          }
        },
        required: ["attributes", "suggestions"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No analysis received from Gemini.");
  }
  return JSON.parse(text);
};

export const generatePreview = async (originalImageB64: string, outfitDescription: string): Promise<string | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Data = originalImageB64.split(',')[1] || originalImageB64;

  const prompt = `
    Based on the provided photo of the person, generate a new image where the exact same person is wearing this outfit: ${outfitDescription}. 
    Ensure the person's face and body structure remain consistent. The style should be high-quality fashion photography.
  `;

  // Use gemini-2.5-flash-image for general image generation tasks.
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType: 'image/jpeg' } },
        { text: prompt }
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "3:4"
      }
    }
  });

  // Iterate through all parts to find the image part.
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }

  return null;
};
