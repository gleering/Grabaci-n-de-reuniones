/**
 * Electron Main Process Entry Point
 * Initializes the application and sets up IPC communication
 */

import { app } from 'electron';
import path from 'path';
import isDev from 'electron-is-dev';

// Import services and utilities
import {
  config,
  createLogger,
  createContainer,
  createStreamingEngine,
  DatabaseService,
  createCallSessionService,
  createSettingsService,
  createAnalyticsService,
  createAudioCaptureService,
  MockAudioProvider,
} from '../../../src';

import { SalesCopiloApp, createApp } from './app';
import { createIpcHandler } from './ipc-handler';

const logger = createLogger('Main', config.logLevel);

async function main() {
  logger.info('Starting Sales Copilot Desktop', {
    version: '0.1.0',
    environment: config.env,
    isDevelopment: isDev,
  });

  try {
    // 1. Create Electron app
    const electronApp = createApp();

    // 2. Create Service Container
    const container = createContainer();

    // 3. Register core services
    container.register('logger', () => logger);
    container.register('config', () => config);

    container.register('streamingEngine', () => {
      const engine = createStreamingEngine(logger);
      logger.info('StreamingEngine initialized');
      return engine;
    });

    container.register('database', () => {
      const db = new DatabaseService({
        path: config.database.path,
        logger,
        verbose: config.isDevelopment,
      });
      return db;
    });

    // Get instances for initialization
    const streamingEngine = container.get('streamingEngine');
    const database = container.get('database');

    // 4. Initialize database
    await database.initialize();
    await database.runMigrations();
    logger.info('Database initialized');

    // 5. Register remaining services
    container.register('callSessionService', () =>
      createCallSessionService(streamingEngine, logger),
    );

    container.register('audioProvider', () => new MockAudioProvider());
    container.register('audioCaptureService', () => {
      const provider = container.get('audioProvider');
      return createAudioCaptureService(provider, streamingEngine, logger);
    });

    container.register('settingsService', () =>
      createSettingsService(database.settingsRepository, streamingEngine, logger),
    );

    container.register('analyticsService', () =>
      createAnalyticsService(logger, config.analytics.enabled),
    );

    // 6. Initialize container
    await container.initialize();
    logger.info('Service container initialized');

    // 7. Initialize Electron app
    await electronApp.initialize();

    // 8. Setup IPC handlers
    const mainWindow = electronApp.getMainWindow();
    const overlayWindow = electronApp.getOverlayWindow();
    const ipcHandler = createIpcHandler(
      {
        callSession: container.get('callSessionService'),
        database,
        settings: container.get('settingsService'),
        analytics: container.get('analyticsService'),
        streaming: streamingEngine,
        logger,
      },
      mainWindow,
      overlayWindow,
      () => {
        // Callback to create overlay window when requested
        const current = electronApp.getOverlayWindow();
        if (!current) {
          electronApp.createOverlayWindow();
        }
      },
    );
    ipcHandler.setupHandlers();
    logger.info('IPC handlers setup complete');

    // 9. Cleanup on app quit
    app.on('before-quit', async () => {
      logger.info('App quitting, cleaning up resources');
      await database.close();
      await container.close();
    });

    logger.info('Application started successfully');
  } catch (error) {
    logger.error('Failed to start application', error as Error);
    app.quit();
  }
}

// Start the application
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

export {};
