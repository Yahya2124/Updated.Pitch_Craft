import { GoogleGenAI, Type } from "@google/genai";
import { PitchData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    startupName: { type: Type.STRING, description: "A creative and catchy name for the startup." },
    tagline: { type: Type.STRING, description: "A short, memorable tagline for the startup." },
    elevatorPitch: { type: Type.STRING, description: "A concise 2-3 sentence elevator pitch." },
    problemStatement: { type: Type.STRING, description: "A clear statement of the problem the startup is solving." },
    solutionStatement: { type: Type.STRING, description: "A clear statement of how the startup solves the problem." },
    targetAudience: { type: Type.STRING, description: "A description of the primary target audience." },
    uniqueValueProposition: { type: Type.STRING, description: "What makes this startup unique and valuable compared to competitors." },
    heroCopy: { type: Type.STRING, description: "Compelling headline copy for a website's hero section." },
    colorPalette: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "A creative name for the color palette (e.g., 'Innovation Blue')." },
        hexCodes: {
          type: Type.ARRAY,
          items: { type: Type.STRING, description: "A hex color code, e.g., '#4F46E5'." },
          description: "An array of 4-5 complementary hex color codes."
        },
        description: { type: Type.STRING, description: "A brief explanation of why this palette is suitable for the brand." },
      },
      required: ["name", "hexCodes", "description"]
    },
    logoConcept: {
      type: Type.OBJECT,
      properties: {
        concept: { type: Type.STRING, description: "A simple, creative concept for a logo." },
        description: { type: Type.STRING, description: "A brief description of the logo concept and its symbolism." },
      },
      required: ["concept", "description"]
    },
  },
  required: [
    "startupName", "tagline", "elevatorPitch", "problemStatement", "solutionStatement",
    "targetAudience", "uniqueValueProposition", "heroCopy", "colorPalette", "logoConcept"
  ]
};

export interface GenerationOptions {
    idea: string;
    tone: 'Professional' | 'Creative';
    industry?: string;
    customAudience?: string;
}

export const generatePitch = async (options: GenerationOptions): Promise<PitchData> => {
  const { idea, tone, industry, customAudience } = options;
  try {
    const prompt = `
      You are PitchCraft, an elite AI startup accelerator and branding genius. Your tagline is "Tumhara AI Startup Partner."
      A user will provide their startup idea and some context. Your mission is to generate a complete, high-quality startup pitch and brand identity package.

      **User's Idea:** "${idea}"
      **Desired Tone:** "${tone}"
      **Industry:** "${industry || 'Not specified'}"
      **User-defined Target Audience:** "${customAudience || 'Not specified. Please infer from the idea.'}"

      **Instructions:**
      1.  Deeply analyze all the provided information. If an industry is specified, your output MUST be tailored to it. The naming, branding, and messaging should feel authentic to that sector.
      2.  If a custom target audience is defined, use that as the primary audience. Otherwise, infer the most logical audience from the idea.
      3.  Generate all components as per the JSON schema. The output must be in English.
      4.  Tone Adaptation:
          - If **Professional**, the language should be corporate, data-driven, and investor-focused.
          - If **Creative**, the language should be innovative, bold, and customer-centric.
      5.  Be exceptionally creative and inspiring. The output should feel like it came from a world-class agency.
      6.  Ensure all generated content is cohesive, aligning perfectly with the core idea, tone, and industry.
      7.  For the color palette, choose colors that masterfully reflect the startup's industry and ethos.
      8.  For the logo concept, devise a simple, powerful, and memorable visual idea.
      9.  Return the entire output as a single, perfectly structured JSON object that strictly adheres to the provided schema. Do not include any markdown formatting like \`\`\`json.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.9,
        topP: 0.95,
      },
    });

    const jsonText = response.text.trim();
    const parsedData = typeof jsonText === 'string' ? JSON.parse(jsonText) : jsonText;
    return parsedData as PitchData;

  } catch (error)
  {
    console.error("Error generating pitch with Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`The AI failed to craft a pitch. This could be a temporary issue with the API or your connection. Please try again. Details: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the pitch. Please try again.");
  }
};