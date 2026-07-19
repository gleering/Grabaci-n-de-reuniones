import { AudioCaptureService } from '../audio-capture.service';
import { MockAudioProvider } from '../providers/mock-audio.provider';
import { createStreamingEngine } from '../../streaming/streaming-engine';
import { createLogger } from '../../../lib/logger';

describe('AudioCaptureService', () => {
  let service: AudioCaptureService;
  let provider: MockAudioProvider;
  let logger = createLogger('Test', 'debug');

  beforeEach(() => {
    provider = new MockAudioProvider();
    const streamingEngine = createStreamingEngine(logger);
    service = new AudioCaptureService(provider, streamingEngine, logger);
  });

  afterEach(() => {
    service.destroy();
  });

  test('should initialize service', () => {
    expect(service).toBeDefined();
  });

  test('should start capturing audio', async () => {
    await service.start();
    expect(provider.isStarted()).toBe(true);
  });

  test('should stop capturing audio', async () => {
    await service.start();
    const chunks = await service.stop();
    expect(provider.isStarted()).toBe(false);
    expect(chunks).toBeDefined();
    expect(Array.isArray(chunks)).toBe(true);
  });

  test('should pause audio capture', async () => {
    await service.start();
    await service.pause();
    expect(provider.isStarted()).toBe(true);
  });

  test('should resume audio capture', async () => {
    await service.start();
    await service.pause();
    await service.resume();
    expect(provider.isStarted()).toBe(true);
  });

  test('should emit audio chunk events', async () => {
    const chunks: any[] = [];
    service.on('audio:chunk', (chunk) => {
      chunks.push(chunk);
    });

    await service.start();
    await new Promise((resolve) => setTimeout(resolve, 250));
    await service.stop();

    expect(chunks.length).toBeGreaterThan(0);
  });
});
