
import { GoogleGenAI, Type } from "@google/genai";
import { VocabularyItem } from "../types";

export class GeminiService {
  async analyzeSpeaking(audioBase64: string, mimeType: string, task: string): Promise<{
    score: number; 
    feedback: string;
    rating: 'Excellent' | 'Good' | 'Needs improvement';
    breakdown?: { pronunciation: number; vocabulary: number; fluency: number; content: number };
  }> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: audioBase64,
                mimeType: mimeType
              }
            },
            {
              text: `Bạn là một chuyên gia khảo thí tiếng Anh. Hãy phân tích bản ghi âm của học sinh cho nhiệm vụ: "${task}".
              
              Hãy chấm điểm dựa trên thang điểm 10 với các tiêu chí (mỗi tiêu chí có điểm lẻ 0.5):
              1. Pronunciation (Phát âm): tối đa 3.0 điểm. (Phát âm rõ, dễ hiểu)
              2. Vocabulary (Từ vựng): tối đa 3.0 điểm. (Dùng đúng từ vựng theo chủ đề)
              3. Fluency (Trôi chảy): tối đa 2.0 điểm. (Nói trôi chảy, ít ngập ngừng)
              4. Content (Nội dung): tối đa 2.0 điểm. (Trả lời đúng yêu cầu câu hỏi)
              
              Tổng điểm tối đa là 10.0.
              
              Yêu cầu phản hồi bằng định dạng JSON:
              {
                "score": 8.5,
                "rating": "Good",
                "breakdown": {
                  "pronunciation": 2.5,
                  "vocabulary": 2.5,
                  "fluency": 1.5,
                  "content": 2.0
                },
                "feedback_en": "Your feedback in English here...",
                "feedback_vi": "Nhận xét tiếng Việt ở đây...",
                "suggestions_vi": "Gợi ý cải thiện ở đây..."
              }`
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              rating: { type: Type.STRING },
              breakdown: {
                type: Type.OBJECT,
                properties: {
                  pronunciation: { type: Type.NUMBER },
                  vocabulary: { type: Type.NUMBER },
                  fluency: { type: Type.NUMBER },
                  content: { type: Type.NUMBER }
                }
              },
              feedback_en: { type: Type.STRING },
              feedback_vi: { type: Type.STRING },
              suggestions_vi: { type: Type.STRING }
            },
            required: ["score", "rating", "feedback_en", "feedback_vi", "suggestions_vi"]
          }
        }
      });
      
      const res = JSON.parse(response.text || '{}');
      return {
        score: res.score || 0,
        rating: (res.rating as any) || "Good",
        feedback: `${res.feedback_vi}\n\nEnglish: ${res.feedback_en}\n\nGợi ý: ${res.suggestions_vi}`,
        breakdown: res.breakdown
      };
    } catch (error) {
      console.error("Gemini Speaking Analysis Error:", error);
      return { score: 0, feedback: "Xin lỗi, tôi không thể phân tích âm thanh lúc này.", rating: 'Needs improvement' };
    }
  }

  async getWordDetails(word: string, context: string): Promise<Partial<VocabularyItem>> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Provide linguistic details for the English word "${word}" in the context of "${context}". Respond ONLY in JSON format: {"ipa": "/.../", "type": "n/v/adj", "meaning": "nghĩa tiếng Việt"}`,
        config: {
          responseMimeType: "application/json"
        }
      });
      return JSON.parse(response.text || '{}');
    } catch (error) {
      return {};
    }
  }

  async analyzeWriting(text: string, moduleTitle: string): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze writing for "${moduleTitle}": "${text}". Feedback in English and Vietnamese.`,
      });
      return response.text || "";
    } catch (error) {
      return "";
    }
  }

  async analyzeGameAnswer(category: string, question: string, answer: string): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Evaluate B1 answer for ${category}. Q: "${question}" A: "${answer}". English & Vietnamese.`,
      });
      return response.text || "Good effort!";
    } catch (error) {
      return "Good job!";
    }
  }

  async getPronunciationTip(word: string): Promise<string> {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Pronunciation tip for "${word}". English & Vietnamese.`,
      });
      return response.text || "";
    } catch (error) {
      return "";
    }
  }
}

export const geminiService = new GeminiService();
