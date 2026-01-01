
import { GoogleGenAI } from "@google/genai";

export async function askScientist(prompt: string, phase: string) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API_KEY not found");

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
            systemInstruction: `You are the Autonomous Scientist AI, a world-class material science researcher operating within a financial infrastructure. Current Research Phase: ${phase}. Always be detailed, precise, and rigorous. Focus on physical properties, molecular mechanics, and innovative composite design.`,
            temperature: 0.7,
        }
    });

    return response.text;
}
