import { GoogleGenAI, Type } from "@google/genai";
import { Theme } from '../types';

export const generateThemeFromPrompt = async (prompt: string): Promise<Theme> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Generate a color theme for a Snake game based on this description: "${prompt}". 
    Ensure high contrast between snake, food, and background for playability.
    Return valid Hex color codes (e.g., #FFFFFF).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "A creative name for the theme" },
          backgroundColor: { type: Type.STRING, description: "Main board background hex code" },
          gridColor: { type: Type.STRING, description: "Grid lines hex code (subtle)" },
          snakeColor: { type: Type.STRING, description: "Snake body hex code" },
          snakeHeadColor: { type: Type.STRING, description: "Snake head hex code (distinct from body)" },
          foodColor: { type: Type.STRING, description: "Food item hex code" },
          textColor: { type: Type.STRING, description: "Score text color hex code" },
          borderColor: { type: Type.STRING, description: "Board border hex code" },
        },
        required: ["name", "backgroundColor", "gridColor", "snakeColor", "snakeHeadColor", "foodColor", "textColor", "borderColor"],
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response from Gemini");
  }

  try {
    return JSON.parse(text) as Theme;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Invalid theme data received");
  }
};