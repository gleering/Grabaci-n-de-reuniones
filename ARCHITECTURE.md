# Sales Copilot Desktop - Architecture Documentation

## Overview

Sales Copilot Desktop is a modular, scalable desktop application built with Electron, React, and TypeScript. The architecture follows Clean Architecture principles with a feature-based folder structure.

## High-Level Architecture

```
┌─────────────────────────────────────────────────┐
│         Electron Application (Desktop)          │
├─────────────────────────────────────────────────┤
│  Main Process (Node.js)     │ Renderer (React)  │
│  - IPC Bridge               │ - UI Components   │
│  - Service Container        │ - Overlay Window  │
│  - Audio Capture            │ - Settings/Pages  │
│  - Call Session Management  │ - Real-time Sync  │
└─────────────────────────────────────────────────┘
                      ↕
┌─────────────────────────────────────────────────┐
│           Core Services Layer                   │
│  (Provider-agnostic, feature-based)             │
├─────────────────────────────────────────────────┤
│  - Audio Capture Service                        │
│  - Streaming Engine                             │
│  - Speech-to-Text Adapter                       │
│  - AI Coach Service                             │
│  - Summary Engine                               │
│  - CRM Manager                                  │
│  - Database Service                             │
│  - Settings Service                             │
│  - Analytics Service                            │
│  - Call Session Orchestrator                    │
└─────────────────────────────────────────────────┘
                      ↕
┌─────────────────────────────────────────────────┐
│       External Integrations (Pluggable)         │
├─────────────────────────────────────────────────┤
│  Transcription: Deepgram, AssemblyAI            │
│  AI: OpenAI, Anthropic                          │
│  CRM: HubSpot, Salesforce, Pipedrive            │
│  Workflows: n8n                                 │
│  Knowledge: Notion, Obsidian                    │
└─────────────────────────────────────────────────┘
```

## Project Structure

### Packages (Monorepo)

#### `packages/shared/`
Shared types, interfaces, constants, and utilities used across the application.

```
shared/
├── src/
│   ├── types/           # Call, Audio, AI, CRM, IPC types
│   ├── interfaces/      # Provider interfaces, Database contracts
│   ├── constants/       # IPC channels, Event names, Error codes
│   └── utils/           # Validators, Logger, Error handler
├── package.json
└── tsconfig.json
```

**Exports:**
- `Call`, `Participant`, `CallStatus` - Call management types
- `AudioChunk`, `AudioDevice` - Audio types
- `AIInsights`, `SalesStage` - AI analysis types
- `IAudioProvider`, `ISTTProvider`, `IAIProvider` - Provider interfaces
- `IDatabase`, `IRepository` - Database contracts
- `ILogger`, `AppError` - Logging and error handling

#### `packages/electron-main/`
Electron main process (Node.js backend). Runs services and manages IPC.

```
electron-main/
├── src/
│   ├── index.ts         # Entry point
│   ├── app.ts           # Electron app initialization
│   ├── ipc.ts           # IPC channel handlers
│   ├── preload.ts       # Preload script for security
│   └── features/        # Feature-specific main process code
├── package.json
└── tsconfig.json
```

#### `packages/renderer/`
React + Next.js frontend (Electron renderer process).

```
renderer/
├── src/
│   ├── pages/           # Next.js pages
│   │   ├── _app.tsx
│   │   ├── index.tsx
│   │   ├── settings.tsx
│   │   └── history.tsx
│   ├── components/      # React components
│   │   ├── overlay/
│   │   ├── common/
│   │   └── settings/
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utilities
│   └── styles/          # CSS and Tailwind
├── next.config.js
├── tailwind.config.ts
└── package.json
```

### Core Services (`src/`)

Services implement the business logic, organized by feature:

#### 1. Audio Module (`src/features/audio/`)

**Responsibility:** Abstract audio capture from the system.

```typescript
// Interface (provider-agnostic)
interface IAudioProvider {
  start(): Promise<void>;
  stop(): Promise<void>;
  getDevices(): Promise<AudioDevice[]>;
  onChunk(callback: (chunk: AudioChunk) => void): void;
}

// Service (uses provider)
class AudioCaptureService {
  constructor(private provider: IAudioProvider) {}
  async start(): Promise<void> { }
}

// Implementations
class SystemAudioProvider implements IAudioProvider { }
class MicrophoneProvider implements IAudioProvider { }
```

**Key Files:**
- `audio-capture.service.ts` - Main service
- `providers/` - Pluggable implementations

#### 2. Streaming Engine (`src/features/streaming/`)

**Responsibility:** Real-time event streaming using EventEmitter.

```typescript
class StreamingEngine extends EventEmitter {
  emit(EVENT_NAMES.CALL_STARTED, callId);
  on(EVENT_NAMES.TRANSCRIPTION_UPDATED, (data) => {});
}
```

**Events:**
- `call:started`, `call:ended`
- `audio:chunk-received`
- `transcription:updated`, `transcription:final`
- `ai:analysis-complete`
- `summary:generated`

#### 3. Speech-to-Text (`src/features/speech-to-text/`)

**Responsibility:** Pluggable transcription provider system.

```typescript
interface ISTTProvider {
  transcribe(audio: AudioChunk): Promise<TranscriptionResult>;
  startStreaming(): Promise<AsyncIterator<TranscriptionChunk>>;
}

class STTAdapter {
  constructor(private provider: ISTTProvider) {}
  async transcribeStream(audio$: Observable<AudioChunk>) { }
}
```

**Providers:**
- Deepgram (stub, ready for implementation)
- AssemblyAI (stub, ready for implementation)

#### 4. AI Coach Service (`src/features/ai-coach/`)

**Responsibility:** AI-powered call analysis and recommendations.

```typescript
interface IAIProvider {
  analyze(context: CallContext): Promise<AIInsights>;
  streamAnalysis(transcript: string): AsyncIterator<Partial<AIInsights>>;
}

class AICoacService {
  constructor(private aiProvider: IAIProvider) {}
  
  async analyze(callId: string): Promise<AIInsights> {
    const insights = await this.aiProvider.analyze({...});
    return insights;
  }
}
```

**Sub-services:**
- `ObjectionDetector` - Identify customer objections
- `QuestionSuggester` - Recommend follow-up questions
- `SalesStagIdentifier` - Detect where in pipeline

**Providers:**
- OpenAI (stub, ready for implementation)
- Anthropic (future)

#### 5. Summary Engine (`src/features/summary/`)

**Responsibility:** Post-call analysis and automatic documentation.

```typescript
class SummaryEngine {
  async generate(call: Call): Promise<Summary> {
    return {
      executiveSummary: "...",
      keyTakeaways: [...],
      actionItems: [...],
      nextSteps: [...]
    };
  }
}
```

**Prompt Templates:**
- Executive summary
- Key takeaways
- Action items
- Next steps

#### 6. CRM Integration (`src/features/crm/`)

**Responsibility:** Orchestrate multiple CRM adapters.

```typescript
interface ICRMProvider {
  sync(callData: CallData): Promise<void>;
  getContact(email: string): Promise<any>;
  createContact(contact: any): Promise<string>;
}

class CRMManager {
  private providers = new Map<string, ICRMProvider>();
  
  async sync(callId: string): Promise<void> {
    for (const provider of this.providers.values()) {
      await provider.sync(...);
    }
  }
}
```

**Adapters:**
- HubSpot (stub)
- Salesforce (stub)
- Pipedrive (stub)

#### 7. Database (`src/features/database/`)

**Responsibility:** SQLite persistence with migration system.

```typescript
interface IDatabase {
  initialize(): Promise<void>;
  runMigrations(): Promise<void>;
  callRepository: ICallRepository;
  transcriptRepository: ITranscriptRepository;
  summaryRepository: ISummaryRepository;
  settingsRepository: ISettingsRepository;
}

class DatabaseService implements IDatabase {
  constructor(private config: DatabaseConfig) {}
}
```

**Repositories:**
- `CallRepository` - Call CRUD
- `TranscriptRepository` - Store transcriptions
- `SummaryRepository` - Store post-call summaries
- `SettingsRepository` - User configuration

**Migrations:**
- `001_initial_schema.sql` - Core tables
- `002_call_metadata.sql` - Extended metadata

**Schema:**
```sql
calls (id, platform, status, duration, ...)
transcripts (id, call_id, content, ...)
summaries (id, call_id, executive_summary, ...)
settings (key, value, ...)
```

#### 8. Settings Service (`src/features/settings/`)

**Responsibility:** Manage user configuration and API keys.

```typescript
class SettingsService {
  async get<T>(key: string): Promise<T>;
  async set<T>(key: string, value: T): Promise<void>;
  async getAll(): Promise<Record<string, any>>;
}
```

**Settings Categories:**
- API keys (encrypted)
- Audio preferences
- CRM credentials
- UI preferences
- Notification settings

#### 9. Analytics (`src/features/analytics/`)

**Responsibility:** Event tracking and performance monitoring.

```typescript
class AnalyticsService {
  trackEvent(name: string, context?: Record<string, any>): void;
  trackError(error: Error, context?: Record<string, any>): void;
  trackPerformance(metric: string, value: number): void;
}
```

#### 10. Call Session (`src/features/call-session/`)

**Responsibility:** Orchestrate entire call workflow.

```typescript
type CallState = 'idle' | 'active' | 'recording' | 'processing' | 'complete';

class CallSessionService {
  private state: CallState = 'idle';
  
  async start(callId: string): Promise<Call>;
  async record(): Promise<void>;
  async stop(): Promise<Summary>;
  getState(): CallState;
}
```

**State Transitions:**
```
idle → active → recording → processing → complete
  ↑                              ↓
  └──────────────────────────────┘
```

### Infrastructure Layer (`src/lib/`)

#### Configuration Manager

```typescript
// src/lib/config.ts
export const config = {
  env: process.env.NODE_ENV,
  openai: { apiKey: process.env.OPENAI_API_KEY },
  database: { path: process.env.DB_PATH },
  audio: { sampleRate: 16000 },
  // ...
};
```

#### Service Container (Dependency Injection)

```typescript
// src/lib/service-container.ts
class ServiceContainer {
  private services = new Map<string, any>();
  
  register<T>(name: string, factory: () => T): void;
  get<T>(name: string): T;
}

// Usage
const container = new ServiceContainer();
container.register('logger', () => new Logger('app'));
container.register('database', () => new DatabaseService(config));
container.register('audioCapture', () => 
  new AudioCaptureService(new SystemAudioProvider()));
```

#### Logger

```typescript
// src/lib/logger.ts
interface ILogger {
  debug(message: string, context?: Record<string, any>): void;
  info(message: string, context?: Record<string, any>): void;
  warn(message: string, context?: Record<string, any>): void;
  error(message: string, error?: Error, context?: Record<string, any>): void;
}

// Pino-based implementation for production
```

#### Error Handling

```typescript
// src/lib/error-handler.ts
class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode: number = 500,
    public context?: Record<string, any>
  ) {}
}

// Usage
throw new AppError(
  ERROR_CODES.AUDIO_DEVICE_NOT_FOUND,
  'No audio devices available',
  500,
  { availableDevices: [] }
);
```

#### Database Factory

```typescript
// src/lib/database-factory.ts
class DatabaseFactory {
  static create(config: DatabaseConfig): IDatabase {
    if (config.type === 'sqlite') {
      return new SQLiteDatabase(config);
    }
    if (config.type === 'postgres') {
      return new PostgresDatabase(config);
    }
    throw new Error('Unsupported database type');
  }
}
```

## IPC Communication

Electron IPC bridges main and renderer processes:

```typescript
// Constants
const IPC_CHANNELS = {
  CALL_START: 'call:start',
  CALL_STOP: 'call:stop',
  TRANSCRIPTION_UPDATE: 'transcription:update',
  AI_INSIGHTS_UPDATE: 'ai:insights:update',
  // ...
};

// Main process listens
ipcMain.handle(IPC_CHANNELS.CALL_START, async (event, payload) => {
  const call = await callSessionService.start(payload.callId);
  return call;
});

// Renderer invokes
const result = await ipcRenderer.invoke(IPC_CHANNELS.CALL_START, { callId: '123' });

// Real-time updates via events
ipcMain.on(EVENT_NAMES.TRANSCRIPTION_UPDATED, (event, data) => {
  mainWindow.webContents.send(IPC_CHANNELS.TRANSCRIPTION_UPDATE, data);
});
```

## Data Flow

### Typical Call Flow

```
User starts call
    ↓
CallSessionService.start()
    ↓
AudioCaptureService.start() → AudioChunk events
    ↓
StreamingEngine.emit(AUDIO_CHUNK_RECEIVED)
    ↓
STTAdapter streams chunks → TranscriptionChunk events
    ↓
StreamingEngine.emit(TRANSCRIPTION_UPDATED)
    ↓
IPC sends to Renderer (UI update)
    ↓
Renderer Overlay displays transcription
    ↓
(Async) AICoacService.analyze(transcript)
    ↓
StreamingEngine.emit(AI_ANALYSIS_COMPLETE)
    ↓
IPC sends insights to Renderer
    ↓
Overlay displays suggestions

User ends call
    ↓
CallSessionService.stop()
    ↓
SummaryEngine.generate(call)
    ↓
CRMManager.sync(callData)
    ↓
DatabaseService.save(call, transcript, summary)
    ↓
Event: CALL_COMPLETE
    ↓
Renderer shows summary and actions
```

## Testing Strategy

### Unit Tests

Each service has `__tests__/` folder:

```typescript
describe('AudioCaptureService', () => {
  let service: AudioCaptureService;
  let provider: MockAudioProvider;
  
  beforeEach(() => {
    provider = new MockAudioProvider();
    service = new AudioCaptureService(provider, mockLogger);
  });
  
  it('should capture audio chunks', async () => {
    await service.start();
    expect(provider.started).toBe(true);
  });
});
```

### Integration Tests

Test service-to-service communication:

```typescript
describe('Call Flow Integration', () => {
  it('should stream audio through to transcription', async () => {
    const call = await sessionService.start('call-123');
    // Verify audio → STT → streaming chain
  });
});
```

### E2E Tests (Post-MVP)

Test full Electron app workflows using Playwright.

## Scalability Considerations

### Horizontal Scaling

Each service can scale independently:
- Audio processing → offload to worker threads
- AI analysis → queue jobs to n8n
- CRM sync → background worker

### Database Migration Path

```
SQLite (MVP)
    ↓
PostgreSQL (Phase 2)
    ↓
Cloud Database (Phase 3)
```

Prepared with abstract `IDatabase` interface.

### Multi-tenancy

Schema ready for future expansion:
```sql
ALTER TABLE calls ADD COLUMN workspace_id TEXT;
```

### Real-time Sync

Event-driven architecture supports cloud sync via WebSockets when needed.

## Performance Optimization

### Audio Processing

- Stream audio in chunks (not buffer entire call)
- Use worker threads for heavy processing
- Configure sample rate based on STT provider

### AI Analysis

- Async analysis (don't block UI)
- Stream partial results to UI
- Cache model embeddings

### Database

- Index on frequently queried columns
- Paginate results on list endpoints
- Archive old calls to cold storage

## Security

- **API Keys**: Encrypt in database, load from env vars only
- **IPC**: Validate all messages, use preload script
- **Audio**: Never store unencrypted user recordings
- **CRM**: Use OAuth where available, rotate tokens
- **Dependencies**: Regular security audits

## Dependencies

### Core
- `electron` - Desktop framework
- `next` - React framework
- `react` - UI library
- `typescript` - Type safety
- `tailwindcss` - Styling

### Backend
- `sqlite3` - Database (MVP)
- `dotenv` - Configuration
- `pino` - Logging

### Development
- `eslint` - Linting
- `prettier` - Formatting
- `jest` - Testing
- `ts-node` - TypeScript execution

**Philosophy**: Minimal dependencies, production-quality code.

## Deployment

### Development

```bash
npm run dev
```

Starts Electron main and Next.js dev server with hot reload.

### Production Build

```bash
npm run build
```

Builds all packages and Electron executable for current platform.

### Cross-Platform Build

Configured with `electron-builder`:
- macOS: `.dmg` installer
- Windows: `.exe` installer
- Linux: `.AppImage` or `.deb`

## Future Roadmap

1. **Real Audio Processing** - Actual mic/system capture
2. **Live Transcription** - Real-time STT streaming
3. **AI Analysis Engine** - Integrated reasoning
4. **Automatic Summaries** - Post-call documentation
5. **CRM Sync** - Multi-CRM support
6. **Analytics Dashboard** - Call metrics and trends
7. **Mobile App** - React Native version
8. **Web Version** - Next.js web app
9. **Self-Hosted** - Docker deployment
10. **AI Model Fine-tuning** - Custom sales coaching

---

For implementation details, see individual service documentation.
For contribution guidelines, see [CONTRIBUTING.md](./CONTRIBUTING.md).
