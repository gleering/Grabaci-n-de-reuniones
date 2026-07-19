import { IAudioProvider, AudioChunk, AudioDevice } from '@sales-copilot/shared';

export class MockAudioProvider implements IAudioProvider {
  private started = false;
  private paused = false;
  private onChunkCallback?: (chunk: AudioChunk) => void;
  private chunkInterval?: NodeJS.Timeout;

  async start(): Promise<void> {
    this.started = true;
    this.paused = false;

    // Simulate audio chunks every 100ms
    this.chunkInterval = setInterval(() => {
      if (!this.paused && this.onChunkCallback) {
        const chunk: AudioChunk = {
          data: Buffer.alloc(4096),
          timestamp: Date.now(),
          duration: 100,
          sampleRate: 16000,
        };
        this.onChunkCallback(chunk);
      }
    }, 100);
  }

  async stop(): Promise<void> {
    this.started = false;
    if (this.chunkInterval) {
      clearInterval(this.chunkInterval);
    }
  }

  async pause(): Promise<void> {
    this.paused = true;
  }

  async resume(): Promise<void> {
    this.paused = false;
  }

  async getDevices(): Promise<AudioDevice[]> {
    return [
      {
        id: 'default-mic',
        name: 'Default Microphone',
        kind: 'input',
      },
      {
        id: 'system-audio',
        name: 'System Audio',
        kind: 'input',
      },
    ];
  }

  onChunk(callback: (chunk: AudioChunk) => void): void {
    this.onChunkCallback = callback;
  }

  async destroy(): Promise<void> {
    if (this.chunkInterval) {
      clearInterval(this.chunkInterval);
    }
    this.started = false;
  }

  isStarted(): boolean {
    return this.started;
  }
}
