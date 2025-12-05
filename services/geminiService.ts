import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Transaction } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize safely, mock if no key for UI demo purposes, but in real app we need the key.
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateRecoveryMessage = async (
  transaction: Transaction,
  businessName: string
): Promise<string> => {
  if (!ai) {
    return "Error: API Key not configured. Unable to generate message.";
  }

  const model = "gemini-2.5-flash";
  
  const prompt = `
    You are an expert payment recovery specialist for a company called "${businessName}".
    
    A customer named ${transaction.customerName} has a failed payment of ${transaction.currency} ${transaction.amount}.
    The failure reason was: "${transaction.failureReason}".
    
    Write a polite, professional, yet urgent short email message (max 50 words) to send to this customer.
    Includes a placeholder [LINK] for the recovery link.
    Do not include a subject line, just the body.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "Could not generate message.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate AI recovery message. Please try again later.";
  }
};

export const analyzeFailure = async (reason: string): Promise<string> => {
  if (!ai) return "AI unavailable.";
  
  const model = "gemini-2.5-flash";
  const prompt = `
    Analyze this payment failure reason: "${reason}".
    Provide 1 sentence explaining what it means in plain English for a non-technical business owner, 
    and 1 sentence suggesting the best recovery strategy (e.g., retry instantly, email customer, check card details).
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text || "Analysis unavailable.";
  } catch (error) {
    return "Could not analyze failure.";
  }
}
