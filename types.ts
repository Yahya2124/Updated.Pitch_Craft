
export interface PitchData {
  startupName: string;
  tagline: string;
  elevatorPitch: string;
  problemStatement: string;
  solutionStatement: string;
  targetAudience: string;
  uniqueValueProposition: string;
  heroCopy: string;
  colorPalette: {
    name: string;
    hexCodes: string[];
    description: string;
  };
  logoConcept: {
    concept: string;
    description: string;
  };
}

export interface User {
    id: string;
    email: string;
    passwordHash: string; // In a real app, never store plain text passwords
}

export interface Pitch {
    id: string;
    userId: string;
    createdAt: string;
    data: PitchData;
    generationOptions: import('./services/geminiService').GenerationOptions;
}
