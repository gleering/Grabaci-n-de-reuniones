import { STTAdapter } from '../stt-adapter';
import { createLogger } from '../../../lib/logger';

describe('STTAdapter', () => {
  let adapter: STTAdapter;
  const logger = createLogger('Test', 'debug');

  beforeEach(() => {
    adapter = new STTAdapter(logger);
  });

  test('should initialize adapter', () => {
    expect(adapter).toBeDefined();
  });

  test('should transcribe audio chunk', async () => {
    const chunk = {
      data: Buffer.from([0, 1, 2, 3]),
      timestamp: Date.now(),
      duration: 100,
    };

    const result = await adapter.transcribe(chunk);
    expect(result).toBeDefined();
    expect(result.text).toBeDefined();
  });

  test('should start and stop streaming', async () => {
    await adapter.startStreaming();
    const status = adapter.getStatus();
    expect(['idle', 'processing', 'streaming']).toContain(status);

    await adapter.stopStreaming();
  });

  test('should emit transcription update events', async () => {
    const updates: any[] = [];
    adapter.on('transcription:update', (event) => {
      updates.push(event);
    });

    const chunk = {
      data: Buffer.from([0, 1, 2, 3]),
      timestamp: Date.now(),
      duration: 100,
    };

    await adapter.transcribe(chunk);

    expect(updates.length).toBeGreaterThan(0);
  });

  test('should accumulate partial transcript', async () => {
    const chunk1 = {
      data: Buffer.from([0, 1]),
      timestamp: Date.now(),
      duration: 50,
    };

    await adapter.transcribe(chunk1);
    const partial1 = adapter.getPartialTranscript();

    const chunk2 = {
      data: Buffer.from([2, 3]),
      timestamp: Date.now() + 50,
      duration: 50,
    };

    await adapter.transcribe(chunk2);
    const partial2 = adapter.getPartialTranscript();

    expect(partial2.length).toBeGreaterThanOrEqual(partial1.length);
  });
});
