# Contributing to Sales Copilot Desktop

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a feature branch from `main`
4. Make your changes
5. Submit a pull request

## Code Standards

### TypeScript

- Enable strict mode: `"strict": true`
- Use explicit return types on functions
- Avoid `any` types - use `unknown` if needed
- Import types separately: `import type { Foo } from './bar'`

### Naming Conventions

```typescript
// Classes and Interfaces
class AudioCaptureService {}
interface IAudioProvider {}

// Functions and Variables
const captureAudio = (): void => {};
let audioChunks: AudioChunk[] = [];

// Constants
const AUDIO_SAMPLE_RATE = 16000;

// Files
- Services: audio-capture.service.ts
- Interfaces: audio-provider.ts (no 'I' prefix in filename)
- Types: audio.ts
- Tests: audio.service.test.ts
```

### Comments

- Avoid comments for obvious code
- Only comment complex algorithms or non-obvious design decisions
- Use TSDoc for public APIs

```typescript
// ❌ Avoid
// Loop through calls
for (const call of calls) {
  // ...
}

// ✅ Good
for (const call of calls) {
  // No comment needed - code is clear
}

// ✅ Complex logic needs comment
// Exponential backoff: 2s, 4s, 8s, 16s max
const delay = Math.min(Math.pow(2, retryCount) * 1000, 16000);
```

### Error Handling

Always use `AppError` from `@sales-copilot/shared`:

```typescript
import { AppError, ERROR_CODES } from '@sales-copilot/shared';

throw new AppError(
  ERROR_CODES.AUDIO_DEVICE_NOT_FOUND,
  'No audio device available',
  500,
  { deviceId: id },
);
```

### Logging

Use injected Logger instance:

```typescript
class AudioCaptureService {
  constructor(private logger: ILogger) {}

  async start(): Promise<void> {
    this.logger.info('Audio capture started');
  }
}
```

## Git Workflow

### Branch Naming

```
feat/feature-name       # New feature
fix/bug-name           # Bug fix
docs/section-name      # Documentation
refactor/component     # Refactoring
chore/task             # Maintenance
```

### Commit Messages

Format: `type(scope): description`

```bash
git commit -m "feat(audio): add microphone device selection"
git commit -m "fix(ipc): handle channel timeout"
git commit -m "docs(readme): update installation"
git commit -m "refactor(database): simplify migration"
git commit -m "chore(deps): update typescript to 5.3"
```

**Rules:**
- Use imperative mood: "add", not "added"
- Keep first line under 50 characters
- Add detailed explanation after blank line if needed
- Reference issues: "fixes #123"

### Pull Request Process

1. Create PR with descriptive title
2. Fill in the PR template
3. Link related issues
4. Ensure CI passes (lint, type-check, tests)
5. Request review
6. Address review comments

## Testing

### Structure

Tests live in `__tests__/` folders alongside source:

```
src/features/audio/
├── audio-capture.service.ts
└── __tests__/
    └── audio-capture.service.test.ts
```

### Coverage Targets

- Unit tests: 70% minimum
- Integration tests: Key service interactions
- E2E tests: User workflows (post-MVP)

### Example Tests

```typescript
describe('AudioCaptureService', () => {
  let service: AudioCaptureService;
  let provider: MockAudioProvider;

  beforeEach(() => {
    provider = new MockAudioProvider();
    service = new AudioCaptureService(provider, mockLogger);
  });

  describe('start', () => {
    it('should start audio capture', async () => {
      await service.start();
      expect(provider.started).toBe(true);
    });

    it('should throw error if device not found', async () => {
      provider.setError('DEVICE_NOT_FOUND');
      await expect(service.start()).rejects.toThrow(AppError);
    });
  });
});
```

## Code Review Checklist

- [ ] Code follows style guide
- [ ] All tests pass
- [ ] Types are explicit (no `any`)
- [ ] Error handling is comprehensive
- [ ] No console.log statements
- [ ] Commit messages are clear
- [ ] Documentation is updated
- [ ] No commented-out code

## Running Locally

```bash
# Install deps
npm install

# Type check
npm run type-check

# Lint
npm run lint:fix

# Format
npm run format

# Test
npm run test

# Dev mode
npm run dev
```

## Troubleshooting

### Monorepo Issues

If workspace dependencies aren't resolving:

```bash
# Clean and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build --workspaces
```

### TypeScript Errors

```bash
npm run type-check -- --listFiles
```

### Test Failures

```bash
npm run test -- --verbose --detectOpenHandles
```

## Architecture Guidelines

### Service Layer Pattern

```typescript
// ❌ Avoid tight coupling
class CallSessionService {
  async start(): Promise<void> {
    const audio = new AudioCaptureService();
  }
}

// ✅ Use dependency injection
class CallSessionService {
  constructor(private audio: IAudioProvider) {}

  async start(): Promise<void> {
    await this.audio.start();
  }
}
```

### Provider Pattern

Always abstract integrations:

```typescript
// Core logic - provider agnostic
class AICoachService {
  constructor(private aiProvider: IAIProvider) {}
  
  async analyze(transcript: string): Promise<AIInsights> {
    return this.aiProvider.analyze({ transcript });
  }
}

// Provider implementations
class OpenAIProvider implements IAIProvider {}
class AnthropicProvider implements IAIProvider {}
```

### Event Streaming

Use EventEmitter for real-time data:

```typescript
const events = new EventEmitter();
events.on(EVENT_NAMES.CALL_STARTED, (callId) => {});
events.emit(EVENT_NAMES.CALL_STARTED, 'call-123');
```

## Documentation

Update docs when:
- Adding new modules
- Changing architecture
- Adding public APIs
- Updating configuration

Documentation files:
- `README.md` - Project overview
- `ARCHITECTURE.md` - Detailed design
- `CONTRIBUTING.md` - This file
- JSDoc on public APIs

## Performance Considerations

- Minimize main thread blocking
- Use async/await properly
- Stream large audio data, don't buffer
- Lazy-load heavy dependencies
- Profile before optimizing

## Security

- Never commit `.env` or secrets
- Validate all inputs
- Use HTTPS for external APIs
- Encrypt stored API keys
- Report security issues privately

## Questions?

Open an issue or check the [Architecture documentation](./ARCHITECTURE.md).
