/**
 * Bootstrap Example - How to initialize the entire system
 * This is an example showing how to wire up all services using the ServiceContainer
 */

import { config, createLogger, createContainer } from './index';
import {
  createStreamingEngine,
  DatabaseService,
  createCallSessionService,
  createAudioCaptureService,
  createSTTAdapter,
  createAICoacService,
  createCRMManager,
  createSettingsService,
  createSummaryEngine,
  createAnalyticsService,
  MockAudioProvider,
} from './index';

export async function bootstrapApplication() {
  const logger = createLogger('Bootstrap', config.logLevel);

  logger.info('Starting application bootstrap', {
    environment: config.env,
    isDevelopment: config.isDevelopment,
  });

  try {
    // 1. Create Service Container (Dependency Injection)
    const container = createContainer();

    // 2. Register configuration
    container.register('config', () => config);

    // 3. Register Logger
    container.register('logger', () => createLogger('App', config.logLevel));

    // 4. Register Streaming Engine
    container.register('streamingEngine', () => {
      const eng = createStreamingEngine(logger);
      logger.info('StreamingEngine initialized');
      return eng;
    });

    // 5. Register Database Service
    container.register('database', () => {
      const db = new DatabaseService({
        path: config.database.path,
        logger,
        verbose: config.isDevelopment,
      });
      return db;
    });

    // 6. Get instances for chaining
    const streamingEngine = container.get('streamingEngine');
    const database = container.get('database');

    // 7. Initialize database
    await database.initialize();
    await database.runMigrations();
    logger.info('Database initialized with migrations');

    // 8. Register Call Session Service
    container.register('callSessionService', () =>
      createCallSessionService(streamingEngine, logger),
    );

    // 9. Register Audio Capture Service
    container.register('audioProvider', () => new MockAudioProvider());
    container.register('audioCaptureService', () => {
      const provider = container.get('audioProvider');
      return createAudioCaptureService(provider, streamingEngine, logger);
    });

    // 10. Register STT Adapter
    container.register('sttAdapter', () => {
      // In production, instantiate real provider (Deepgram, AssemblyAI)
      // For now using stub
      const mockProvider = {
        async transcribe() {
          return {
            fullText: 'Mock transcription',
            chunks: [],
            duration: 0,
          };
        },
        async *startStreaming() {
          yield { text: 'Mock', isFinal: false, startTime: 0, endTime: 0 };
        },
        async stopStreaming() {},
        getStatus: () => 'idle',
      };

      return createSTTAdapter(mockProvider, streamingEngine, logger);
    });

    // 11. Register AI Coach Service
    container.register('aiCoacService', () => {
      // In production, instantiate real provider (OpenAI, Anthropic)
      // For now using stub
      const mockProvider = {
        async analyze() {
          return {
            salesStage: 'discovery',
            suggestedQuestions: ['Tell me more about your needs'],
            detectedObjections: [],
            nextSteps: ['Schedule demo'],
            confidence: 0.8,
            timestamp: new Date(),
          };
        },
        async *streamAnalysis() {
          yield { salesStage: 'discovery' };
        },
        validateConfig: () => true,
      };

      return createAICoacService(mockProvider, streamingEngine, logger);
    });

    // 12. Register CRM Manager
    container.register('crmManager', () => {
      const crm = createCRMManager(streamingEngine, logger);
      // Register providers (HubSpot, Salesforce, Pipedrive stubs)
      // crm.registerProvider('hubspot', new HubSpotProvider(...));
      return crm;
    });

    // 13. Register Settings Service
    container.register('settingsService', () => {
      const settings = createSettingsService(database.settingsRepository, streamingEngine, logger);
      settings.registerSchema({
        key: 'openai_api_key',
        type: 'string',
        required: config.isProduction,
      });
      return settings;
    });

    // 14. Register Summary Engine
    container.register('summaryEngine', () => createSummaryEngine(streamingEngine, logger));

    // 15. Register Analytics Service
    container.register('analyticsService', () =>
      createAnalyticsService(logger, config.analytics.enabled),
    );

    // Initialize all services
    await container.initialize();

    logger.info('Application bootstrap completed successfully');

    return container;
  } catch (error) {
    logger.error('Bootstrap failed', error as Error);
    throw error;
  }
}

// Example usage:
// const container = await bootstrapApplication();
// const callSession = container.get('callSessionService');
// const call = await callSession.start({ platform: 'zoom' });
