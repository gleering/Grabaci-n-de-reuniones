import {
  AudioChunk,
  AudioDevice,
  TranscriptionChunk,
  TranscriptionResult,
  AIInsights,
  Call,
} from '../types';

export interface IAudioProvider {
  start(): Promise<void>;
  stop(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  getDevices(): Promise<AudioDevice[]>;
  onChunk(callback: (chunk: AudioChunk) => void): void;
  destroy(): Promise<void>;
}

export interface ISTTProvider {
  transcribe(audio: AudioChunk): Promise<TranscriptionResult>;
  startStreaming(): Promise<AsyncIterator<TranscriptionChunk>>;
  stopStreaming(): Promise<void>;
  getStatus(): 'idle' | 'processing' | 'streaming';
}

export interface IAIProvider {
  analyze(context: CallContext): Promise<AIInsights>;
  streamAnalysis(transcript: string): AsyncIterator<Partial<AIInsights>>;
  validateConfig(): boolean;
}

export interface ICRMProvider {
  sync(callData: CallData): Promise<void>;
  getContact(email: string): Promise<any>;
  createContact(contact: any): Promise<string>;
  updateContact(id: string, contact: any): Promise<void>;
}

export interface CallContext {
  callId: string;
  transcript: string;
  participants: string[];
  platform: string;
  duration: number;
}

export interface CallData {
  callId: string;
  transcript: string;
  summary: string;
  insights: AIInsights;
  participants: string[];
}
