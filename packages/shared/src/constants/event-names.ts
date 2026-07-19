export const EVENT_NAMES = {
  // Call events
  CALL_STARTED: 'call:started',
  CALL_ENDED: 'call:ended',
  CALL_PAUSED: 'call:paused',
  CALL_RESUMED: 'call:resumed',

  // Audio events
  AUDIO_CHUNK_RECEIVED: 'audio:chunk-received',
  AUDIO_ERROR: 'audio:error',

  // Transcription events
  TRANSCRIPTION_UPDATED: 'transcription:updated',
  TRANSCRIPTION_FINAL: 'transcription:final',
  TRANSCRIPTION_ERROR: 'transcription:error',

  // AI events
  AI_ANALYSIS_COMPLETE: 'ai:analysis-complete',
  AI_ANALYSIS_ERROR: 'ai:analysis-error',

  // Summary events
  SUMMARY_GENERATED: 'summary:generated',
  SUMMARY_ERROR: 'summary:error',

  // CRM events
  CRM_SYNC_STARTED: 'crm:sync-started',
  CRM_SYNC_COMPLETED: 'crm:sync-completed',
  CRM_SYNC_ERROR: 'crm:sync-error',

  // Settings events
  SETTINGS_CHANGED: 'settings:changed',

  // Error events
  ERROR_OCCURRED: 'error:occurred',
} as const;

export type EventName = (typeof EVENT_NAMES)[keyof typeof EVENT_NAMES];
