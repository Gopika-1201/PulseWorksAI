import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: "Say hello in one word",
});
console.log(response.text);
