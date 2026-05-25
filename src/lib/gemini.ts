import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("⚠️ Warning: GEMINI_API_KEY is not defined in environment variables. AI doubt chatbot features will run in mock demonstration mode.");
}

// Instantiate the official Gemini SDK
export const ai = new GoogleGenAI({ apiKey: apiKey || "DEMO_KEY" });

// Helper to determine if we are running in mock mode
export const isAiMockMode = !apiKey;
