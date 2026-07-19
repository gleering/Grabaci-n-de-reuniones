import {
  ISTTProvider,
  AudioChunk,
  TranscriptionResult,
  TranscriptionChunk,
  ILogger,
} from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';

export type STTStatus = 'idle' | 'processing' | 'streaming';

export class STTAdapter {
  private status: STTStatus = 'idle';
  private fullTranscript = '';

  constructor(
    private provider: ISTTProvider,
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {}

  async transcribe(audio: AudioChunk): Promise<TranscriptionResult> {
    if (this.status !== 'idle') {
      throw new Error('Transcription already in progress');
    }

    try {
      this.status = 'processing';
      this.logger.debug('Starting transcription', {
        audioSize: audio.data.length,
      });

      const result = await this.provider.transcribe(audio);

      this.fullTranscript = result.fullText;
      this.status = 'idle';

      this.logger.info('Transcription completed', {
        textLength: result.fullText.length,
        chunkCount: result.chunks.length,
      });

      this.streamingEngine.emit(EVENT_NAMES.TRANSCRIPTION_FINAL, {
        text: result.fullText,
        duration: result.duration,
      });

      return result;
    } catch (error) {
      this.status = 'idle';
      this.logger.error('Transcription failed', error as Error);
      this.streamingEngine.emit(EVENT_NAMES.TRANSCRIPTION_ERROR, {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  async startStreaming(): Promise<AsyncIterator<TranscriptionChunk>> {
    if (this.status !== 'idle') {
      throw new Error('Streaming already in progress');
    }

    try {
      this.status = 'streaming';
      this.fullTranscript = '';
      this.logger.info('Starting streaming transcription');

      return await this.provider.startStreaming();
    } catch (error) {
      this.status = 'idle';
      this.logger.error('Failed to start streaming', error as Error);
      this.streamingEngine.emit(EVENT_NAMES.TRANSCRIPTION_ERROR, {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  async stopStreaming(): Promise<void> {
    if (this.status !== 'streaming') {
      throw new Error('Streaming not in progress');
    }

    try {
      await this.provider.stopStreaming();
      this.status = 'idle';

      this.logger.info('Streaming transcription stopped', {
        transcriptLength: this.fullTranscript.length,
      });

      this.streamingEngine.emit(EVENT_NAMES.TRANSCRIPTION_FINAL, {
        text: this.fullTranscript,
      });
    } catch (error) {
      this.status = 'idle';
      this.logger.error('Failed to stop streaming', error as Error);
      throw error;
    }
  }

  getStatus(): STTStatus {
    return this.status;
  }

  getPartialTranscript(): string {
    return this.fullTranscript;
  }

  clearTranscript(): void {
    this.fullTranscript = '';
  }
}

export const createSTTAdapter = (
  provider: ISTTProvider,
  streamingEngine: StreamingEngine,
  logger: ILogger,
): STTAdapter => {
  return new STTAdapter(provider, streamingEngine, logger);
};
