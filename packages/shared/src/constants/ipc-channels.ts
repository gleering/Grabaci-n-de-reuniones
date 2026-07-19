export const IPC_CHANNELS = {
  // Call control
  CALL_START: 'call:start',
  CALL_STOP: 'call:stop',
  CALL_PAUSE: 'call:pause',
  CALL_RESUME: 'call:resume',

  // Data updates
  TRANSCRIPTION_UPDATE: 'transcription:update',
  AI_INSIGHTS_UPDATE: 'ai:insights:update',
  CALL_METADATA_UPDATE: 'call:metadata:update',

  // Settings
  SETTINGS_SAVE: 'settings:save',
  SETTINGS_LOAD: 'settings:load',
  SETTINGS_UPDATED: 'settings:updated',

  // UI Events
  OVERLAY_SHOW: 'overlay:show',
  OVERLAY_HIDE: 'overlay:hide',
  OVERLAY_TOGGLE: 'overlay:toggle',

  // Database
  CALL_HISTORY_GET: 'call-history:get',
  CALL_HISTORY_DELETE: 'call-history:delete',

  // Status
  APP_STATUS_GET: 'app:status:get',
  APP_STATUS_CHANGED: 'app:status:changed',
} as const;

export type IPCChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];
