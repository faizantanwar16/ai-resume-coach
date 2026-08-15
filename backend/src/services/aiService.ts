import { GoogleGenAI } from "@google/genai";

const getClient = (): GoogleGenAI => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not defined in .env");
  return new GoogleGenAI({ apiKey });
};

interface AIMessageOptions {
  systemPrompt?: string;
  maxTokens?: number;
}

/**
 * Core reusable function to send a prompt to the AI and get back text.
 * Every AI feature (resume gen, gap analysis, rewriter) should call this.
 */
export const askAI = async (
  userPrompt: string,
  options: AIMessageOptions = {}
): Promise<string> => {
  const client = getClient();
  const { systemPrompt, maxTokens = 2048 } = options;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        maxOutputTokens: maxTokens,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No text content returned from AI");

    return text;
  } catch (error) {
    console.error("AI API error:", error);
    throw new Error("Failed to get response from AI service");
  }
};

/**
 * Variant that expects the AI to return valid JSON and parses it.
 * Useful for structured outputs like gap analysis or match scores.
 */
export const askAIForJSON = async <T>(
  userPrompt: string,
  options: AIMessageOptions = {}
): Promise<T> => {
  const raw = await askAI(userPrompt, {
    ...options,
    systemPrompt:
      (options.systemPrompt || "") +
      "\n\nRespond ONLY with valid JSON. No markdown formatting, no code fences, no preamble or explanation.",
  });

  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch (error) {
    console.error("Failed to parse AI JSON response:", raw);
    throw new Error("AI returned malformed data");
  }
};