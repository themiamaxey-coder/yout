import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ChannelAnalysis {
  performanceReview: string;
  actionableSteps: string[];
  contentStrategy: string;
  marketingStrategy: string;
  uploadSchedule: string;
  profitableFormats: string[];
  audienceInsights: string;
}

export async function analyzeChannelData(channelData: any, videoData: any[], analyticsData: any): Promise<ChannelAnalysis> {
  const prompt = `
    Analyze this YouTube channel data and provide a comprehensive diagnostic report.
    
    Channel Info: ${JSON.stringify(channelData)}
    Recent Top Videos: ${JSON.stringify(videoData)}
    Last 30 Days Analytics: ${JSON.stringify(analyticsData)}
    
    Provide a detailed analysis including:
    1. Performance Review: Evaluate metrics, retention, and engagement.
    2. Actionable Steps: Specific things to improve.
    3. Content Strategy: Custom ideas for new videos.
    4. Marketing Strategy: How to increase reach and revenue.
    5. Upload Schedule: Best times and frequency.
    6. Profitable Formats: Which video types are working best.
    7. Audience Insights: Who is watching and what they want.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          performanceReview: { type: Type.STRING },
          actionableSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          contentStrategy: { type: Type.STRING },
          marketingStrategy: { type: Type.STRING },
          uploadSchedule: { type: Type.STRING },
          profitableFormats: { type: Type.ARRAY, items: { type: Type.STRING } },
          audienceInsights: { type: Type.STRING },
        },
        required: ["performanceReview", "actionableSteps", "contentStrategy", "marketingStrategy", "uploadSchedule", "profitableFormats", "audienceInsights"],
      },
    },
  });

  return JSON.parse(response.text);
}
