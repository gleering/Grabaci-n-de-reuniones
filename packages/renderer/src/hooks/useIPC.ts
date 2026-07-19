'use client';

import { useEffect, useCallback, useRef } from 'react';
import type { IpcApi } from '../../../electron-main/src/preload';

/**
 * Hook to access IPC API from React components
 * Provides safe access to main process through preload script
 */
export function useIPC(): IpcApi {
  if (typeof window === 'undefined') {
    throw new Error('useIPC can only be used in browser');
  }

  if (!window.ipcApi) {
    throw new Error('IPC API not available. Are you running in Electron?');
  }

  return window.ipcApi;
}

/**
 * Hook to listen for IPC events
 * Automatically handles cleanup
 */
export function useIPCListener<T>(
  eventName: string,
  callback: (data: T) => void,
  dependencies: any[] = [],
): void {
  const ipc = useIPC();
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handler = (data: T) => callbackRef.current(data);

    // Map event names to listener methods
    const listenerMap: Record<string, (cb: any) => void> = {
      'transcription:update': (cb) => ipc.onTranscriptionUpdate(cb),
      'ai:insights:update': (cb) => ipc.onAIInsightsUpdate(cb),
      'call:metadata:update': (cb) => ipc.onCallMetadataUpdate(cb),
      'settings:changed': (cb) => ipc.onSettingsChanged(cb),
      'app:status:changed': (cb) => ipc.onAppStatusChanged(cb),
    };

    if (eventName in listenerMap) {
      listenerMap[eventName](handler);

      return () => {
        ipc.removeListener(eventName);
      };
    }
  }, [eventName, ipc, ...dependencies]);
}

/**
 * Hook for call management
 */
export function useCallSession() {
  const ipc = useIPC();

  const startCall = useCallback(
    async (platform: string, participants?: any[]) => {
      return await ipc.startCall({ platform, participants });
    },
    [ipc],
  );

  const stopCall = useCallback(
    async (callId: string) => {
      return await ipc.stopCall(callId);
    },
    [ipc],
  );

  const pauseCall = useCallback(
    async (callId: string) => {
      return await ipc.pauseCall(callId);
    },
    [ipc],
  );

  const getAppStatus = useCallback(async () => {
    return await ipc.getAppStatus();
  }, [ipc]);

  return { startCall, stopCall, pauseCall, getAppStatus };
}

/**
 * Hook for settings management
 */
export function useSettings() {
  const ipc = useIPC();

  const saveSettings = useCallback(
    async (settings: Record<string, any>) => {
      return await ipc.saveSettings(settings);
    },
    [ipc],
  );

  const loadSettings = useCallback(async () => {
    return await ipc.loadSettings();
  }, [ipc]);

  return { saveSettings, loadSettings };
}

/**
 * Hook for call history
 */
export function useCallHistory() {
  const ipc = useIPC();

  const getHistory = useCallback(
    async (limit?: number) => {
      return await ipc.getCallHistory(limit);
    },
    [ipc],
  );

  const deleteCall = useCallback(
    async (callId: string) => {
      return await ipc.deleteCallHistory(callId);
    },
    [ipc],
  );

  return { getHistory, deleteCall };
}

/**
 * Hook for overlay control
 */
export function useOverlay() {
  const ipc = useIPC();

  const showOverlay = useCallback(async () => {
    return await ipc.showOverlay();
  }, [ipc]);

  const hideOverlay = useCallback(async () => {
    return await ipc.hideOverlay();
  }, [ipc]);

  const toggleOverlay = useCallback(async () => {
    return await ipc.toggleOverlay();
  }, [ipc]);

  return { showOverlay, hideOverlay, toggleOverlay };
}
