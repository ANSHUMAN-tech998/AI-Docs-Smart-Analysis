
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Summary, ChatMessage } from "../types";

const API_KEY = process.env.API_KEY || '';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  async generateSummary(content: string): Promise<Summary> {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the following document and provide a JSON summary.
      Document Content: ${content.substring(0, 30000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: { type: Type.STRING, description: "A high-level summary of the document." },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key takeaways." },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific items needing attention or answers." },
          },
          required: ["overview", "keyPoints", "actionItems"],
        },
      },
    });

    return JSON.parse(response.text || '{}');
  }

  async chat(message: string, history: ChatMessage[], context: string): Promise<string> {
    const chat = this.ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: `You are an expert document assistant. Use the following context to answer questions precisely. If the answer isn't in the context, say you don't know based on the provided files.
        Context: ${context.substring(0, 30000)}`,
      }
    });

    // In a real app we would map history to parts, but simple chat for now
    const response = await chat.sendMessage({ message });
    return response.text || "No response generated.";
  }

  async speak(text: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this precisely: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
  }

  connectLive(callbacks: any, context: string) {
    return this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: `You are DocuVoice, an interactive conversational assistant. 
        You have access to the following document context: ${context.substring(0, 10000)}.
        Help the user understand the document through natural spoken conversation.`,
      },
    });
  }
}

export const gemini = new GeminiService();
