import { SettingsService } from '../settings.service';
import { SettingsRepository } from '../../database/repositories/settings.repository';
import { createStreamingEngine } from '../../streaming/streaming-engine';
import { createLogger } from '../../../lib/logger';

describe('SettingsService', () => {
  let service: SettingsService;
  let repository: SettingsRepository;
  const logger = createLogger('Test', 'debug');

  beforeEach(() => {
    repository = new SettingsRepository({} as any);
    const streamingEngine = createStreamingEngine(logger);
    service = new SettingsService(repository, streamingEngine, logger);
  });

  test('should initialize service', () => {
    expect(service).toBeDefined();
  });

  test('should set and get setting', async () => {
    await service.set('test_key', 'test_value');
    const value = await service.get('test_key');
    expect(value).toBe('test_value');
  });

  test('should get all settings', async () => {
    await service.set('key1', 'value1');
    await service.set('key2', 'value2');

    const all = await service.getAll();
    expect(all).toBeDefined();
    expect(typeof all).toBe('object');
  });

  test('should register setting schema', () => {
    const schema = {
      test_setting: { type: 'string', required: true },
      test_number: { type: 'number', required: false },
    };

    service.registerSchema(schema);
    expect(service).toBeDefined();
  });

  test('should validate required settings', async () => {
    const schema = {
      required_key: { type: 'string', required: true },
    };

    service.registerSchema(schema);

    // Should fail without required setting
    let isValid = service.validateRequired();
    expect(isValid).toBe(false);

    // Should pass after setting required key
    await service.set('required_key', 'value');
    isValid = service.validateRequired();
    expect(isValid).toBe(true);
  });

  test('should emit settings changed event', async () => {
    const events: any[] = [];
    service.on('settings:changed', (event) => {
      events.push(event);
    });

    await service.set('test_key', 'test_value');

    expect(events.length).toBeGreaterThan(0);
  });

  test('should cache settings', async () => {
    await service.set('cached_key', 'cached_value');
    const value1 = await service.get('cached_key');
    const value2 = await service.get('cached_key');

    expect(value1).toBe(value2);
  });
});
