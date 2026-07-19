/**
 * Integration tests for complete system workflows
 * These tests verify that services work correctly together
 */

import { createContainer, ServiceContainer } from '../lib/service-container';
import { createLogger } from '../lib/logger';
import { config } from '../lib/config';
import { DatabaseService } from '../features/database/database.service';
import { createStreamingEngine } from '../features/streaming/streaming-engine';
import { createCallSessionService } from '../features/call-session/call-session.service';

describe('System Integration', () => {
  let container: ServiceContainer;
  let database: DatabaseService;
  let logger = createLogger('Integration', 'debug');

  beforeEach(async () => {
    container = createContainer();

    // Register services
    container.register('logger', () => logger);
    container.register('config', () => config);

    container.register('streamingEngine', () => {
      return createStreamingEngine(logger);
    });

    container.register('database', () => {
      return new DatabaseService({
        path: ':memory:',
        logger,
        verbose: false,
      });
    });

    container.register('callSessionService', () => {
      const streamingEngine = container.get('streamingEngine');
      return createCallSessionService(streamingEngine, logger);
    });

    // Initialize
    database = container.get('database');
    await database.initialize();
    await database.runMigrations();
    await container.initialize();
  });

  afterEach(async () => {
    await database.close();
    await container.close();
  });

  describe('Call Lifecycle', () => {
    test('should complete full call workflow', async () => {
      const callSessionService = container.get('callSessionService');
      const streamingEngine = container.get('streamingEngine');

      // Track emitted events
      const events: string[] = [];
      streamingEngine.on('call:started', () => events.push('call:started'));
      streamingEngine.on('call:ended', () => events.push('call:ended'));

      // Start call
      const startResult = await callSessionService.start({
        platform: 'zoom',
        participants: [
          { id: '1', name: 'Alice', role: 'host' },
        ],
      });

      expect(startResult.id).toBeDefined();
      expect(startResult.status).toBe('active');
      expect(events).toContain('call:started');

      // Pause call
      await callSessionService.pause(startResult.id);
      const status1 = callSessionService.getStatus(startResult.id);
      expect(status1).toBe('recording');

      // Resume call
      await callSessionService.resume(startResult.id);
      const status2 = callSessionService.getStatus(startResult.id);
      expect(status2).toBe('active');

      // Stop call
      const stopResult = await callSessionService.stop(startResult.id);
      expect(stopResult.status).toBe('processing');
      expect(events).toContain('call:ended');
    });

    test('should persist call to database', async () => {
      const callSessionService = container.get('callSessionService');
      const callRepository = database.callRepository;

      // Start and stop call
      const call = await callSessionService.start({
        platform: 'zoom',
        participants: [],
      });

      await callSessionService.stop(call.id);

      // Verify in database
      const savedCall = await callRepository.findById(call.id);
      expect(savedCall).toBeDefined();
      expect(savedCall?.platform).toBe('zoom');
    });

    test('should prevent concurrent calls', async () => {
      const callSessionService = container.get('callSessionService');

      // Start first call
      const call1 = await callSessionService.start({
        platform: 'zoom',
        participants: [],
      });

      // Try to start second call (should fail or queue)
      const call2 = await callSessionService.start({
        platform: 'teams',
        participants: [],
      });

      // First call should still be active
      expect(callSessionService.getCurrentCallId()).toBe(call1.id);
    });
  });

  describe('Event Streaming', () => {
    test('should forward events through streaming engine', async () => {
      const callSessionService = container.get('callSessionService');
      const streamingEngine = container.get('streamingEngine');

      const receivedEvents: any[] = [];
      streamingEngine.on('call:started', (event) => {
        receivedEvents.push(event);
      });

      const call = await callSessionService.start({
        platform: 'zoom',
        participants: [],
      });

      expect(receivedEvents.length).toBeGreaterThan(0);
      expect(receivedEvents[0].data.id).toBe(call.id);
    });

    test('should emit events with timestamps', async () => {
      const callSessionService = container.get('callSessionService');
      const streamingEngine = container.get('streamingEngine');

      let capturedEvent: any = null;
      streamingEngine.on('call:started', (event) => {
        capturedEvent = event;
      });

      await callSessionService.start({
        platform: 'zoom',
        participants: [],
      });

      expect(capturedEvent).toBeDefined();
      expect(capturedEvent.timestamp).toBeDefined();
      expect(typeof capturedEvent.timestamp).toBe('number');
    });
  });

  describe('Database Persistence', () => {
    test('should save and retrieve call', async () => {
      const callRepository = database.callRepository;
      const callSessionService = container.get('callSessionService');

      // Create call
      const call = await callSessionService.start({
        platform: 'google-meet',
        participants: [
          { id: '1', name: 'Test User', role: 'host' },
        ],
      });

      // Wait and stop
      await new Promise((resolve) => setTimeout(resolve, 100));
      await callSessionService.stop(call.id);

      // Query from database
      const calls = await callRepository.findAll(10);
      expect(calls.length).toBeGreaterThan(0);

      const found = calls.find((c) => c.id === call.id);
      expect(found).toBeDefined();
      expect(found?.platform).toBe('google-meet');
      expect(found?.duration).toBeDefined();
    });

    test('should track call status changes', async () => {
      const callSessionService = container.get('callSessionService');
      const callRepository = database.callRepository;

      const call = await callSessionService.start({
        platform: 'zoom',
        participants: [],
      });

      let saved = await callRepository.findById(call.id);
      expect(saved?.status).toBe('active');

      await callSessionService.pause(call.id);
      saved = await callRepository.findById(call.id);
      expect(saved?.status).toBe('recording');

      await callSessionService.stop(call.id);
      saved = await callRepository.findById(call.id);
      expect(saved?.status).toBe('processing');
    });
  });

  describe('Service Container', () => {
    test('should resolve all dependencies', () => {
      const callSessionService = container.get('callSessionService');
      const logger = container.get('logger');
      const database = container.get('database');
      const streamingEngine = container.get('streamingEngine');

      expect(callSessionService).toBeDefined();
      expect(logger).toBeDefined();
      expect(database).toBeDefined();
      expect(streamingEngine).toBeDefined();
    });

    test('should provide singletons', () => {
      const first = container.get('database');
      const second = container.get('database');
      expect(first).toBe(second);
    });

    test('should cleanup resources', async () => {
      const database = container.get('database');
      const spy = jest.spyOn(database, 'close');

      await container.close();

      expect(spy).toHaveBeenCalled();
    });
  });
});
