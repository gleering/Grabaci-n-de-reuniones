import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@sales-copilot/shared';

/**
 * Preload script - runs in isolated context with access to both
 * Node APIs and DOM. Exposes only safe methods to renderer process.
 */

// Define safe IPC methods
const ipcApi = {
  // Call control
  async startCall(options: { platform: string; participants?: any[] }): Promise<any> {
    return await ipcRenderer.invoke(IPC_CHANNELS.CALL_START, options);
  },

  async stopCall(callId: string): Promise<any> {
    return await ipcRenderer.invoke(IPC_CHANNELS.CALL_STOP, { callId });
  },

  async pauseCall(callId: string): Promise<any> {
    return await ipcRenderer.invoke(IPC_CHANNELS.CALL_PAUSE, { callId });
  },

  // Settings
  async saveSettings(settings: Record<string, any>): Promise<void> {
    return await ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SAVE, settings);
  },

  async loadSettings(): Promise<Record<string, any>> {
    return await ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_LOAD);
  },

  // History
  async getCallHistory(limit?: number): Promise<any[]> {
    return await ipcRenderer.invoke(IPC_CHANNELS.CALL_HISTORY_GET, { limit });
  },

  async deleteCallHistory(callId: string): Promise<boolean> {
    return await ipcRenderer.invoke(IPC_CHANNELS.CALL_HISTORY_DELETE, { callId });
  },

  // App status
  async getAppStatus(): Promise<any> {
    return await ipcRenderer.invoke(IPC_CHANNELS.APP_STATUS_GET);
  },

  // Overlay control
  async showOverlay(): Promise<void> {
    return await ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_SHOW);
  },

  async hideOverlay(): Promise<void> {
    return await ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_HIDE);
  },

  async toggleOverlay(): Promise<void> {
    return await ipcRenderer.invoke(IPC_CHANNELS.OVERLAY_TOGGLE);
  },

  // Event listeners
  onTranscriptionUpdate(callback: (data: any) => void): void {
    ipcRenderer.on(IPC_CHANNELS.TRANSCRIPTION_UPDATE, (_event, data) => {
      callback(data);
    });
  },

  onAIInsightsUpdate(callback: (data: any) => void): void {
    ipcRenderer.on(IPC_CHANNELS.AI_INSIGHTS_UPDATE, (_event, data) => {
      callback(data);
    });
  },

  onCallMetadataUpdate(callback: (data: any) => void): void {
    ipcRenderer.on(IPC_CHANNELS.CALL_METADATA_UPDATE, (_event, data) => {
      callback(data);
    });
  },

  onSettingsChanged(callback: (data: any) => void): void {
    ipcRenderer.on(IPC_CHANNELS.SETTINGS_UPDATED, (_event, data) => {
      callback(data);
    });
  },

  onAppStatusChanged(callback: (data: any) => void): void {
    ipcRenderer.on(IPC_CHANNELS.APP_STATUS_CHANGED, (_event, data) => {
      callback(data);
    });
  },

  // Remove listeners
  removeListener(channel: string): void {
    ipcRenderer.removeAllListeners(channel);
  },
};

// Expose to renderer process
contextBridge.exposeInMainWorld('ipcApi', ipcApi);

// Type definitions for TypeScript
declare global {
  interface Window {
    ipcApi: typeof ipcApi;
  }
}

export type IpcApi = typeof ipcApi;
