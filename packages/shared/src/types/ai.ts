import { SalesStage } from './call';

export interface AIInsights {
  salesStage: SalesStage;
  suggestedQuestions: string[];
  detectedObjections: string[];
  nextSteps: string[];
  confidence: number;
  timestamp: Date;
}

export interface TranscriptionChunk {
  text: string;
  isFinal: boolean;
  startTime: number;
  endTime: number;
}

export interface TranscriptionResult {
  fullText: string;
  chunks: TranscriptionChunk[];
  duration: number;
}
