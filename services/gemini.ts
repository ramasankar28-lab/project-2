
import { GoogleGenAI, Type } from "@google/genai";

export const getAcademicInsights = async () => {
  // Use strictly process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate 3 short, professional academic leadership insights or tips for an ERP dashboard. Focus on administrative efficiency, faculty engagement, and student success. Format as JSON array of strings.",
      config: {
        responseMimeType: "application/json",
      }
    });
    
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Error:", error);
    return [
      "AI insights are currently unavailable. Review your API key configuration.",
      "Encourage faculty to digitize attendance records to improve data accuracy.",
      "Consider cross-branch regulation reviews to standardize grading systems."
    ];
  }
};

export const generateAIQuestion = async (context: {
  course: string;
  co: string;
  bloom: string;
  difficulty: string;
  marks: number;
}) => {
  // Use strictly process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Generate a high-quality academic question for the course "${context.course}".
  The question should target Course Outcome: ${context.co}, 
  Bloom's Level: ${context.bloom}, 
  Difficulty: ${context.difficulty},
  and be worth ${context.marks} marks.
  Provide 3 distinct options with a brief explanation of why they fit the criteria.
  Return as JSON.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ["question", "explanation"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI Generation Error:", error);
    return [
      { question: `Define the core principles related to ${context.co} and explain its significance in ${context.course}.`, explanation: "Fallback question." }
    ];
  }
};
