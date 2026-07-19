# Sales Copilot Desktop - Testing Strategy

## Overview

This document outlines the comprehensive testing strategy for the Sales Copilot Desktop MVP. Our approach follows a pyramid model with a strong foundation of unit tests, complemented by integration and end-to-end tests.

## Test Structure

```
├── Unit Tests (70% of total)
│   ├── src/features/*/__tests__/*.test.ts
│   ├── packages/renderer/__tests__/
│   └── Rapid feedback, isolated concerns
│
├── Integration Tests (20% of total)
│   ├── Tests between services
│   ├── IPC communication tests
│   └── Database persistence tests
│
└── End-to-End Tests (10% of total)
    ├── Full call workflow
    ├── Electron app startup
    └── Multi-window interactions
```

## Running Tests

### Unit Tests Only
```bash
npm run test
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### Integration Tests
```bash
npm run test:integration
```

### All Tests
```bash
npm run test:all
```

## Unit Tests by Module

### 1. AudioCaptureService Tests
**File**: `src/features/audio/__tests__/audio-capture.service.test.ts`

Tests cover:
- Service initialization
- Start/stop audio capture
- Pause/resume functionality
- Audio chunk event emission
- Error handling

**Run**:
```bash
npm test audio-capture
```

### 2. STTAdapter Tests
**File**: `src/features/speech-to-text/__tests__/stt-adapter.test.ts`

Tests cover:
- Single chunk transcription
- Streaming lifecycle
- Partial transcript accumulation
- Event emissions
- Status tracking

**Run**:
```bash
npm test stt-adapter
```

### 3. AICoacService Tests
**File**: `src/features/ai-coach/__tests__/ai-coach.service.test.ts`

Tests cover:
- Call context analysis
- Sales stage detection
- Objection identification
- Suggested question generation
- Analysis event emission

**Run**:
```bash
npm test ai-coach
```

### 4. SettingsService Tests
**File**: `src/features/settings/__tests__/settings.service.test.ts`

Tests cover:
- Setting CRUD operations
- Schema registration and validation
- Cache management
- Event emission
- Required field validation

**Run**:
```bash
npm test settings
```

### 5. Database Service Tests
**File**: `src/features/database/__tests__/database.service.test.ts`

Tests cover:
- Database initialization
- Migration execution
- Repository access
- Connection cleanup

**Run**:
```bash
npm test database
```

### 6. CallSessionService Tests
**File**: `src/features/call-session/__tests__/call-session.service.test.ts`

Tests cover:
- Call lifecycle (start → pause → resume → stop)
- Concurrent call prevention
- State validation
- Event emission
- Duration calculation

**Run**:
```bash
npm test call-session
```

### 7. React Component Tests
**Files**: `packages/renderer/__tests__/components/*.test.tsx`

Tests cover:
- Dashboard page rendering
- Settings form handling
- Call history table display
- Overlay component interaction
- IPC hook usage

**Run**:
```bash
npm test -p renderer
```

## Integration Tests

### IPC Communication Integration
**File**: `packages/electron-main/__tests__/ipc-integration.test.ts`

Tests the full IPC chain:
```typescript
1. Renderer calls IPC method (ipcApi.startCall)
2. Preload script receives invoke
3. Main process handler executes
4. Service processes request
5. Response sent back to renderer
6. Event forwarding works
```

### Service Container Integration
**File**: `src/__tests__/service-container.integration.test.ts`

Tests service initialization and dependency resolution:
```typescript
1. Container registers all services
2. Services initialize correctly
3. Dependencies resolve
4. Cleanup works properly
```

### Database Persistence Integration
**File**: `src/features/database/__tests__/persistence.integration.test.ts`

Tests:
- Call data save/retrieve
- Transcript persistence
- Summary storage
- Settings durability

## End-to-End Test Scenarios

### Scenario 1: Complete Call Flow
1. Start application
2. Launch dashboard
3. Start call
4. Receive transcription
5. Receive AI insights
6. Stop call
7. View history
8. Verify data saved

**Run**:
```bash
npm run test:e2e call-flow
```

### Scenario 2: Overlay Integration
1. Open dashboard
2. Toggle overlay window
3. Minimize/restore overlay
4. Verify real-time updates
5. Check event forwarding

**Run**:
```bash
npm run test:e2e overlay
```

### Scenario 3: Settings Persistence
1. Open settings page
2. Update API keys
3. Save settings
4. Close and restart app
5. Verify settings loaded

**Run**:
```bash
npm run test:e2e settings
```

## Manual Testing Checklist

### Application Startup
- [ ] App starts without errors
- [ ] Main window displays correctly
- [ ] Menu bar visible
- [ ] No console errors

### IPC Communication
- [ ] Dashboard loads app status
- [ ] Start call button works
- [ ] Stop call button works
- [ ] Settings save/load works
- [ ] History displays calls

### Audio Capture
- [ ] MockAudioProvider emits chunks
- [ ] Chunks accumulate during call
- [ ] No errors on stop

### Transcription
- [ ] Transcription updates display in real-time
- [ ] Partial transcripts accumulate
- [ ] Transcription clears on new call

### AI Insights
- [ ] Insights display in overlay
- [ ] Sales stage detected correctly
- [ ] Suggested questions appear
- [ ] Objections highlighted

### Overlay Window
- [ ] Opens with Ctrl+Shift+O
- [ ] Stays on top
- [ ] Minimize button works
- [ ] Close button works
- [ ] Receives real-time events

### Settings
- [ ] All fields editable
- [ ] Settings save successfully
- [ ] Settings load on app restart
- [ ] Form validation works

### Call History
- [ ] Displays previous calls
- [ ] Shows duration correctly
- [ ] Delete functionality works
- [ ] Sorting/filtering works

### Database
- [ ] Calls stored in database
- [ ] Transcripts persisted
- [ ] Summaries saved
- [ ] Settings stored

## Coverage Requirements

| Module | Minimum | Target |
|--------|---------|--------|
| Core Services | 70% | 85% |
| Database Layer | 75% | 90% |
| IPC Handlers | 70% | 85% |
| React Components | 60% | 75% |
| Overall | 70% | 80% |

## Continuous Integration

GitHub Actions workflow (``.github/workflows/test.yml`):
```yaml
- Run all unit tests
- Generate coverage report
- Upload to codecov
- Fail if coverage drops
- Run linting
- Type checking
```

## Testing Best Practices

1. **Isolation**: Each test should be independent
2. **Clarity**: Test names describe what is tested
3. **Mocking**: Mock external dependencies
4. **Cleanup**: Always clean up after tests
5. **Speed**: Unit tests should run in milliseconds
6. **Determinism**: Tests should always pass/fail consistently

## Adding New Tests

When adding a new feature:

1. Create `__tests__` folder in the feature directory
2. Create `.test.ts` file with same name as module
3. Follow existing test structure
4. Use descriptive test names
5. Include both happy path and error cases
6. Update coverage requirements if needed

## Debugging Tests

### Run single test file
```bash
npm test -- audio-capture.service.test.ts
```

### Run with verbose output
```bash
npm test -- --verbose
```

### Debug in VS Code
Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Debug",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand"],
  "console": "integratedTerminal"
}
```

## Performance Testing

Test execution time targets:
- Unit tests: < 3 seconds
- Integration tests: < 10 seconds
- E2E tests: < 30 seconds

Monitor with:
```bash
npm test -- --detectOpenHandles
```

## Future Improvements

1. **Visual Regression Testing**: Screenshot comparison for UI
2. **Performance Profiling**: Memory and CPU usage tracking
3. **Load Testing**: Concurrent call simulation
4. **Accessibility Testing**: A11y validation
5. **Cross-platform Testing**: macOS, Windows, Linux validation

