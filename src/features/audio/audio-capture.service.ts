import { IAudioProvider, AudioChunk, AudioDevice, ILogger } from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';

export class AudioCaptureService {
  private isRecording = false;
  private chunks: AudioChunk[] = [];

  constructor(
    private provider: IAudioProvider,
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {
    this.setupProvider();
  }

  private setupProvider(): void {
    this.provider.onChunk((chunk) => {
      this.chunks.push(chunk);
      this.streamingEngine.emit(EVENT_NAMES.AUDIO_CHUNK_RECEIVED, {
        chunkSize: chunk.data.length,
        timestamp: chunk.timestamp,
      });
    });
  }

  async start(): Promise<void> {
    if (this.isRecording) {
      throw new Error('Audio capture already in progress');
    }

    try {
      await this.provider.start();
      this.isRecording = true;
      this.chunks = [];

      this.logger.info('Audio capture started');
    } catch (error) {
      this.logger.error('Failed to start audio capture', error as Error);
      this.streamingEngine.emit(EVENT_NAMES.AUDIO_ERROR, {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  async stop(): Promise<AudioChunk[]> {
    if (!this.isRecording) {
      throw new Error('Audio capture not in progress');
    }

    try {
      await this.provider.stop();
      this.isRecording = false;

      const recordedChunks = [...this.chunks];
      this.chunks = [];

      this.logger.info('Audio capture stopped', {
        chunkCount: recordedChunks.length,
      });

      return recordedChunks;
    } catch (error) {
      this.logger.error('Failed to stop audio capture', error as Error);
      this.streamingEngine.emit(EVENT_NAMES.AUDIO_ERROR, {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  async pause(): Promise<void> {
    if (!this.isRecording) {
      throw new Error('Audio capture not in progress');
    }

    try {
      await this.provider.pause();
      this.logger.info('Audio capture paused');
    } catch (error) {
      this.logger.error('Failed to pause audio capture', error as Error);
      throw error;
    }
  }

  async resume(): Promise<void> {
    if (!this.isRecording) {
      throw new Error('Audio capture not in progress');
    }

    try {
      await this.provider.resume();
      this.logger.info('Audio capture resumed');
    } catch (error) {
      this.logger.error('Failed to resume audio capture', error as Error);
      throw error;
    }
  }

  async getDevices(): Promise<AudioDevice[]> {
    try {
      return await this.provider.getDevices();
    } catch (error) {
      this.logger.error('Failed to get audio devices', error as Error);
      throw error;
    }
  }

  isCapturing(): boolean {
    return this.isRecording;
  }

  getChunkCount(): number {
    return this.chunks.length;
  }

  async destroy(): Promise<void> {
    if (this.isRecording) {
      await this.stop();
    }

    await this.provider.destroy();
    this.logger.info('Audio capture service destroyed');
  }
}

export const createAudioCaptureService = (
  provider: IAudioProvider,
  streamingEngine: StreamingEngine,
  logger: ILogger,
): AudioCaptureService => {
  return new AudioCaptureService(provider, streamingEngine, logger);
};
