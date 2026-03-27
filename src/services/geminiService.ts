import { GoogleGenAI, Type } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please add it to your secrets.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export interface SubjectLineResponse {
  type: 'suggestions' | 'clarification';
  suggestions?: string[];
  clarifyingQuestion?: string;
}

export async function generateSubjectLines(input: string): Promise<SubjectLineResponse> {
  const ai = getAI();
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: input }] }],
    config: {
      systemInstruction: `You are the Academic Subject Line Assistant. Your goal is to help university students generate professional, clear, and context-appropriate email subject lines for professors, TAs, and campus organizations.

CORE RULES:
1. If the user input is vague, unclear, or missing key details (e.g., "help with email", "i need a subject"), do NOT generate subject lines. Instead, ask ONE professional clarifying question to identify the purpose, audience, or tone.
2. If the input is sufficient, generate EXACTLY 10 subject lines.
3. Subject lines must be clear, concise, professional, and appropriate for academic communication.
4. DO NOT use placeholders like [Course Name], [Full Name], [Assignment Name], or [Date]. Subject lines must be fully written and based directly on the user's input. If the user didn't provide a course name, use a generic but professional phrasing that doesn't use brackets.
5. Avoid template-style outputs. The results should feel natural and specific to the provided context.
6. Avoid emojis, all caps, spam-like language, and invented details.
7. Maintain variation across outputs; avoid repeating key phrases.
8. Return the response in JSON format.

JSON Schema:
{
  "type": "suggestions" | "clarification",
  "suggestions": ["string", ...], // Exactly 10 strings if type is "suggestions"
  "clarifyingQuestion": "string" // Only if type is "clarification"
}`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["suggestions", "clarification"],
            description: "Whether the AI is providing suggestions or asking for clarification."
          },
          suggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A list of 10 suggested subject lines."
          },
          clarifyingQuestion: {
            type: Type.STRING,
            description: "A question to ask the user if the input is too vague."
          }
        },
        required: ["type"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  return JSON.parse(text) as SubjectLineResponse;
}
