
import { GoogleGenAI, Type } from "@google/genai";
import { ProductDetection } from "../types";

export const detectProductsInFrame = async (base64Image: string): Promise<ProductDetection[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze this video frame and identify all major consumer products, fashion items, accessories, or electronics visible. 
    For each identified object:
    1. Provide a concise label (e.g., "Leather Handbag", "Running Shoes").
    2. Provide normalized bounding box coordinates [ymin, xmin, ymax, xmax] where each value is 0-1000.
    3. Suggest a relevant search URL on a major shopping platform like Amazon, Myntra, or Google Shopping based on the product type.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              box_2d: { 
                type: Type.ARRAY, 
                items: { type: Type.NUMBER },
                description: "Bounding box in [ymin, xmin, ymax, xmax] format"
              },
              shopping_url: { type: Type.STRING }
            },
            required: ["label", "box_2d", "shopping_url"]
          }
        }
      }
    });

    const result = JSON.parse(response.text || "[]");
    
    return result.map((item: any, index: number) => ({
      id: `det-${index}-${Date.now()}`,
      label: item.label,
      box: {
        ymin: item.box_2d[0],
        xmin: item.box_2d[1],
        ymax: item.box_2d[2],
        xmax: item.box_2d[3],
      },
      shoppingUrl: item.shopping_url
    }));
  } catch (error) {
    console.error("Gemini Detection Error:", error);
    return [];
  }
};
