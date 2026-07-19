export interface AudioChunk {
  data: Buffer;
  timestamp: number;
  duration: number;
  sampleRate?: number;
}

export interface AudioDevice {
  id: string;
  name: string;
  kind: 'input' | 'output';
}

export interface AudioStream {
  readable: boolean;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
}
