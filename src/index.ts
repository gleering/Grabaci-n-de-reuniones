// Configuration
export * from './lib/config';

// Service Container (DI)
export * from './lib/service-container';

// Logger
export * from './lib/logger';

// Streaming Engine
export * from './features/streaming/streaming-engine';

// Database
export * from './features/database/database.service';
export * from './features/database/migrations/migration-runner';
export * from './features/database/repositories/call.repository';
export * from './features/database/repositories/transcript.repository';
export * from './features/database/repositories/summary.repository';
export * from './features/database/repositories/settings.repository';

// Call Session
export * from './features/call-session/call-session.service';

// Audio Capture
export * from './features/audio/audio-capture.service';
export * from './features/audio/providers/mock-audio.provider';

// Speech-to-Text
export * from './features/speech-to-text/stt-adapter';

// AI Coach
export * from './features/ai-coach/ai-coach.service';

// CRM Integration
export * from './features/crm/crm-manager.service';

// Settings
export * from './features/settings/settings.service';

// Summary Engine
export * from './features/summary/summary-engine.service';

// Analytics
export * from './features/analytics/analytics.service';
