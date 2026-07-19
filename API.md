# Sales Copilot Desktop - IPC API Reference

## Overview

This document describes all IPC (Inter-Process Communication) channels between the Electron main process and React renderer. All communication is type-safe and validated through the preload script.

## Call Control

### `startCall(options)`

Start a new call and begin recording.

**Request**:
```typescript
{
  platform: 'zoom' | 'google-meet' | 'teams' | 'other',
  participants?: Array<{
    id: string,
    name: string,
    email?: string,
    role: 'host' | 'guest'
  }>
}
```

**Response**:
```typescript
{
  id: string,
  createdAt: Date,
  startedAt: Date,
  platform: string,
  participants: Participant[],
  status: 'active'
}
```

**Events Emitted**:
- `call:started` - Call session initiated
- `transcription:update` - Real-time transcription begins
- `ai:insights:update` - AI analysis starts

**Example**:
```typescript
const call = await ipcApi.startCall({
  platform: 'zoom',
  participants: [
    { id: '1', name: 'Alice', role: 'host' },
    { id: '2', name: 'Bob', role: 'guest' }
  ]
});
```

### `stopCall(callId)`

Stop recording and end the call session.

**Request**:
```typescript
{
  callId: string
}
```

**Response**:
```typescript
{
  id: string,
  status: 'complete',
  duration: number,
  endedAt: Date,
  summaryId?: string
}
```

**Events Emitted**:
- `call:ended` - Call session completed
- `transcription:final` - Final transcription sent
- `summary:generated` - Post-call summary available

**Example**:
```typescript
const result = await ipcApi.stopCall('call-123');
console.log(`Call lasted ${result.duration} seconds`);
```

### `pauseCall(callId)`

Pause recording without ending the call.

**Request**:
```typescript
{
  callId: string
}
```

**Response**:
```typescript
{
  id: string,
  status: 'recording',
  pausedAt: Date
}
```

**Events Emitted**:
- `call:paused` - Recording paused
- `transcription:paused` - Transcription paused

## Settings Management

### `saveSettings(settings)`

Save application settings to the database.

**Request**:
```typescript
{
  [key: string]: any
}
```

Supported settings:
- `openai_api_key`: string
- `deepgram_api_key`: string
- `hubspot_api_key`: string
- `salesforce_username`: string
- `audio_sample_rate`: number
- `audio_channels`: number
- `app_theme`: 'light' | 'dark'
- `analytics_enabled`: boolean

**Response**:
```typescript
void
```

**Events Emitted**:
- `settings:changed` - Settings updated

**Example**:
```typescript
await ipcApi.saveSettings({
  openai_api_key: 'sk-...',
  audio_sample_rate: 16000
});
```

### `loadSettings()`

Retrieve all saved settings.

**Request**: None

**Response**:
```typescript
{
  [key: string]: any
}
```

**Example**:
```typescript
const settings = await ipcApi.loadSettings();
const apiKey = settings.openai_api_key;
```

## Call History

### `getCallHistory(limit?)`

Retrieve recent call records.

**Request**:
```typescript
{
  limit?: number  // default 50, max 200
}
```

**Response**:
```typescript
Array<{
  id: string,
  platform: string,
  started_at: string (ISO 8601),
  ended_at?: string,
  duration?: number,
  status: 'idle' | 'active' | 'recording' | 'processing' | 'complete',
  metadata?: any
}>
```

**Example**:
```typescript
const calls = await ipcApi.getCallHistory(10);
calls.forEach(call => {
  console.log(`${call.platform}: ${call.duration}s`);
});
```

### `deleteCallHistory(callId)`

Delete a call record and associated data.

**Request**:
```typescript
{
  callId: string
}
```

**Response**:
```typescript
boolean  // true if deleted, false if not found
```

**Example**:
```typescript
const deleted = await ipcApi.deleteCallHistory('call-123');
```

## Application Status

### `getAppStatus()`

Get current application status.

**Request**: None

**Response**:
```typescript
{
  status: 'idle' | 'active' | 'recording' | 'processing' | 'complete' | 'error',
  currentCallId?: string,
  isReady: boolean,
  version: string,
  environment: 'development' | 'production'
}
```

**Example**:
```typescript
const status = await ipcApi.getAppStatus();
if (status.status === 'active') {
  console.log(`Recording call: ${status.currentCallId}`);
}
```

## Overlay Control

### `showOverlay()`

Show the floating overlay window.

**Request**: None

**Response**: void

**Example**:
```typescript
await ipcApi.showOverlay();
```

### `hideOverlay()`

Hide the floating overlay window.

**Request**: None

**Response**: void

**Example**:
```typescript
await ipcApi.hideOverlay();
```

### `toggleOverlay()`

Toggle overlay window visibility.

**Request**: None

**Response**: void

**Example**:
```typescript
await ipcApi.toggleOverlay();
// Or use keyboard shortcut: Ctrl+Shift+O
```

## Event Listeners

Events are received through `onEventName()` methods. Use the `useIPCListener` hook for automatic cleanup:

```typescript
useIPCListener('transcription:update', (data) => {
  console.log('New transcription:', data.text);
});
```

### Transcription Updates

**Channel**: `transcription:update`

**Data**:
```typescript
{
  text: string,
  isFinal: boolean,
  timestamp: number,
  confidence?: number
}
```

**Usage**:
```typescript
ipcApi.onTranscriptionUpdate((data) => {
  if (data.isFinal) {
    console.log('Transcription complete:', data.text);
  }
});
```

### AI Insights

**Channel**: `ai:insights:update`

**Data**:
```typescript
{
  type: 'suggestion' | 'objection' | 'sales-stage' | 'action-item',
  message: string,
  confidence?: number,
  timestamp: number
}
```

**Usage**:
```typescript
ipcApi.onAIInsightsUpdate((data) => {
  if (data.type === 'objection') {
    showAlert(`Customer objection: ${data.message}`);
  }
});
```

### Call Metadata Updates

**Channel**: `call:metadata:update`

**Data**:
```typescript
{
  callId: string,
  duration?: number,
  participantCount?: number,
  status?: string,
  timestamp: number
}
```

### Settings Changed

**Channel**: `settings:changed`

**Data**:
```typescript
{
  changedKeys: string[],
  timestamp: number
}
```

### App Status Changed

**Channel**: `app:status:changed`

**Data**:
```typescript
{
  status: string,
  previousStatus: string,
  currentCallId?: string,
  timestamp: number
}
```

## React Hooks

### useCallSession()

```typescript
const {
  startCall,
  stopCall,
  pauseCall,
  getAppStatus
} = useCallSession();
```

### useSettings()

```typescript
const {
  saveSettings,
  loadSettings
} = useSettings();
```

### useCallHistory()

```typescript
const {
  getHistory,
  deleteCall
} = useCallHistory();
```

### useOverlay()

```typescript
const {
  showOverlay,
  hideOverlay,
  toggleOverlay
} = useOverlay();
```

### useIPCListener()

```typescript
useIPCListener<T>(
  eventName: string,
  callback: (data: T) => void,
  dependencies?: any[]
): void
```

**Supported Events**:
- `'transcription:update'`
- `'ai:insights:update'`
- `'call:metadata:update'`
- `'settings:changed'`
- `'app:status:changed'`

## Error Handling

All IPC methods throw errors with this structure:

```typescript
{
  code: string,     // Error code
  message: string,  // Human readable
  details?: any     // Additional context
}
```

**Example**:
```typescript
try {
  await ipcApi.startCall({ platform: 'zoom' });
} catch (error) {
  if (error.code === 'CALL_ALREADY_ACTIVE') {
    console.log('A call is already recording');
  }
}
```

## Rate Limiting

- IPC calls are not rate limited in MVP
- Future versions will implement per-channel limits
- Events are not throttled

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+Q (Cmd+Q on Mac) | Exit application |
| Ctrl+Shift+O | Toggle overlay window |
| Ctrl+R | Reload main window |
| Ctrl+I | Open DevTools |

## Best Practices

1. **Always use hooks**: Don't call IPC directly, use `useCallSession()` etc.
2. **Handle errors**: Wrap all IPC calls in try/catch
3. **Cleanup listeners**: Use `useIPCListener` for automatic cleanup
4. **Validate data**: Check response types before using
5. **Debounce**: If saving settings frequently, debounce requests
6. **Log events**: Enable verbose logging during development

## Version Information

This API is for **MVP v0.1.0**. Future versions may introduce:
- Web socket based real-time updates
- Streaming response bodies
- Request cancellation
- Automatic retry logic
- Request timeout configuration

