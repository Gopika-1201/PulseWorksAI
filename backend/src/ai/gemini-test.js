import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeContent(description, prompt) {
    const input = `
You are a helpful AI assistant. You are given a description and a user prompt.
Analyze the description based on the prompt and return a concise summary.

Description: "${description}"
Prompt: "${prompt}"

Respond ONLY with a valid JSON object, no markdown, no extra text:
{
  "summary": "your concise summary here"
}
`;

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: input,
    });

    const raw = response.text.trim().replace(/```json|```/g, "").trim();
    return JSON.parse(raw);
}
