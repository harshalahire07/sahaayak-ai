import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export const analyzeNeedWithAI = async (description) => {
  if (!import.meta.env.VITE_GEMINI_API_KEY) {
    return {
      error: "Gemini API key is missing. Please add it to your .env file."
    };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro"});
    const prompt = `Analyze the following need description and return a JSON object with the following structure: {"title": "...", "urgency": "low | medium | high", "requiredSkills": ["..."], "requiredVolunteers": number, "priority_score": number (0-100), "impact_estimate": number (of people affected), "reasoning": ["..."]}. Description: ${description}`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    // Safely parse the JSON
    const json = JSON.parse(text.replace(/```json/g, '').replace(/```/g, ''));
    return json;
  } catch (error) {
    console.error("Error analyzing with AI:", error);
    return { error: "Failed to analyze with AI." };
  }
};
