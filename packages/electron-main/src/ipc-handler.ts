import { ipcMain, BrowserWindow } from 'electron';
import {
  IPC_CHANNELS,
  CallSessionService,
  DatabaseService,
  SettingsService,
  AnalyticsService,
  StreamingEngine,
  ILogger,
} from '@sales-copilot/shared';

export interface IpcServices {
  callSession: CallSessionService;
  database: DatabaseService;
  settings: SettingsService;
  analytics: AnalyticsService;
  streaming: StreamingEngine;
  logger: ILogger;
}

export interface IpcHandlerOptions {
  mainWindow: BrowserWindow | null;
  overlayWindow?: BrowserWindow | null;
  onOverlayToggle?: () => void;
}

export class IpcHandler {
  constructor(
    private services: IpcServices,
    private mainWindow: BrowserWindow | null,
    private overlayWindow?: BrowserWindow | null,
    private onOverlayToggle?: () => void,
  ) {}

  setupHandlers(): void {
    // Call Control
    ipcMain.handle(IPC_CHANNELS.CALL_START, this.handleCallStart.bind(this));
    ipcMain.handle(IPC_CHANNELS.CALL_STOP, this.handleCallStop.bind(this));
    ipcMain.handle(IPC_CHANNELS.CALL_PAUSE, this.handleCallPause.bind(this));

    // Settings
    ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, this.handleSettingsSave.bind(this));
    ipcMain.handle(IPC_CHANNELS.SETTINGS_LOAD, this.handleSettingsLoad.bind(this));

    // History
    ipcMain.handle(IPC_CHANNELS.CALL_HISTORY_GET, this.handleGetCallHistory.bind(this));
    ipcMain.handle(IPC_CHANNELS.CALL_HISTORY_DELETE, this.handleDeleteCallHistory.bind(this));

    // App Status
    ipcMain.handle(IPC_CHANNELS.APP_STATUS_GET, this.handleGetAppStatus.bind(this));

    // Overlay
    ipcMain.handle(IPC_CHANNELS.OVERLAY_SHOW, this.handleOverlayShow.bind(this));
    ipcMain.handle(IPC_CHANNELS.OVERLAY_HIDE, this.handleOverlayHide.bind(this));
    ipcMain.handle(IPC_CHANNELS.OVERLAY_TOGGLE, this.handleOverlayToggle.bind(this));

    this.setupEventForwarding();
  }

  private async handleCallStart(
    _event: any,
    options: { platform: string; participants?: any[] },
  ): Promise<any> {
    try {
      this.services.logger.info('IPC: Call start requested', { platform: options.platform });
      const call = await this.services.callSession.start({
        platform: options.platform as any,
        participants: options.participants,
      });
      this.services.analytics.trackEvent('call:started', { platform: options.platform });
      return call;
    } catch (error) {
      this.services.logger.error('Failed to start call', error as Error);
      this.services.analytics.trackError(error as Error, { handler: 'handleCallStart' });
      throw error;
    }
  }

  private async handleCallStop(_event: any, options: { callId: string }): Promise<any> {
    try {
      this.services.logger.info('IPC: Call stop requested', { callId: options.callId });
      const call = await this.services.callSession.stop(options.callId);
      this.services.analytics.trackEvent('call:stopped', { callId: options.callId });
      return call;
    } catch (error) {
      this.services.logger.error('Failed to stop call', error as Error);
      this.services.analytics.trackError(error as Error, { handler: 'handleCallStop' });
      throw error;
    }
  }

  private async handleCallPause(_event: any, options: { callId: string }): Promise<void> {
    try {
      this.services.logger.info('IPC: Call pause requested', { callId: options.callId });
      await this.services.callSession.pause(options.callId);
      this.services.analytics.trackEvent('call:paused', { callId: options.callId });
    } catch (error) {
      this.services.logger.error('Failed to pause call', error as Error);
      throw error;
    }
  }

  private async handleSettingsSave(
    _event: any,
    settings: Record<string, any>,
  ): Promise<void> {
    try {
      this.services.logger.info('IPC: Settings save requested', {
        keyCount: Object.keys(settings).length,
      });
      for (const [key, value] of Object.entries(settings)) {
        await this.services.settings.set(key, value);
      }
    } catch (error) {
      this.services.logger.error('Failed to save settings', error as Error);
      throw error;
    }
  }

  private async handleSettingsLoad(_event: any): Promise<Record<string, any>> {
    try {
      this.services.logger.debug('IPC: Settings load requested');
      return await this.services.settings.getAll();
    } catch (error) {
      this.services.logger.error('Failed to load settings', error as Error);
      throw error;
    }
  }

  private async handleGetCallHistory(_event: any, options: { limit?: number }): Promise<any[]> {
    try {
      this.services.logger.debug('IPC: Call history requested', { limit: options.limit });
      const calls = await this.services.database.callRepository.findAll(
        options.limit || 100,
        0,
      );
      return calls;
    } catch (error) {
      this.services.logger.error('Failed to get call history', error as Error);
      throw error;
    }
  }

  private async handleDeleteCallHistory(_event: any, options: { callId: string }): Promise<boolean> {
    try {
      this.services.logger.info('IPC: Call delete requested', { callId: options.callId });
      await this.services.database.transcriptRepository.delete(options.callId);
      await this.services.database.summaryRepository.delete(options.callId);
      return await this.services.database.callRepository.delete(options.callId);
    } catch (error) {
      this.services.logger.error('Failed to delete call', error as Error);
      throw error;
    }
  }

  private async handleGetAppStatus(_event: any): Promise<any> {
    try {
      const currentCallId = this.services.callSession.getCurrentCallId();
      const status = currentCallId
        ? this.services.callSession.getStatus(currentCallId)
        : 'idle';

      return {
        status,
        currentCallId,
        isReady: true,
      };
    } catch (error) {
      this.services.logger.error('Failed to get app status', error as Error);
      return { status: 'error', isReady: false };
    }
  }

  private async handleOverlayShow(): Promise<void> {
    this.services.logger.info('IPC: Overlay show requested');
    if (this.onOverlayToggle) {
      this.onOverlayToggle();
    }
  }

  private async handleOverlayHide(): Promise<void> {
    this.services.logger.info('IPC: Overlay hide requested');
    if (this.overlayWindow && !this.overlayWindow.isDestroyed()) {
      this.overlayWindow.hide();
    }
  }

  private async handleOverlayToggle(): Promise<void> {
    this.services.logger.info('IPC: Overlay toggle requested');
    if (this.overlayWindow && !this.overlayWindow.isDestroyed()) {
      if (this.overlayWindow.isVisible()) {
        this.overlayWindow.hide();
      } else {
        this.overlayWindow.show();
      }
    } else if (this.onOverlayToggle) {
      this.onOverlayToggle();
    }
  }

  private setupEventForwarding(): void {
    const sendToWindow = (window: BrowserWindow | null | undefined, channel: string, data: any) => {
      if (window && !window.isDestroyed()) {
        window.webContents.send(channel, data);
      }
    };

    this.services.streaming.on('transcription:updated', (event) => {
      sendToWindow(this.mainWindow, IPC_CHANNELS.TRANSCRIPTION_UPDATE, event.data);
      sendToWindow(this.overlayWindow, IPC_CHANNELS.TRANSCRIPTION_UPDATE, event.data);
    });

    this.services.streaming.on('ai:insights:update', (event) => {
      sendToWindow(this.mainWindow, IPC_CHANNELS.AI_INSIGHTS_UPDATE, event.data);
      sendToWindow(this.overlayWindow, IPC_CHANNELS.AI_INSIGHTS_UPDATE, event.data);
    });

    this.services.streaming.on('call:metadata:update', (event) => {
      sendToWindow(this.mainWindow, IPC_CHANNELS.CALL_METADATA_UPDATE, event.data);
      sendToWindow(this.overlayWindow, IPC_CHANNELS.CALL_METADATA_UPDATE, event.data);
    });

    this.services.streaming.on('settings:changed', (event) => {
      sendToWindow(this.mainWindow, IPC_CHANNELS.SETTINGS_UPDATED, event.data);
      sendToWindow(this.overlayWindow, IPC_CHANNELS.SETTINGS_UPDATED, event.data);
    });

    this.services.logger.info('IPC event forwarding setup complete');
  }
}

export const createIpcHandler = (
  services: IpcServices,
  mainWindow: BrowserWindow | null,
  overlayWindow?: BrowserWindow | null,
  onOverlayToggle?: () => void,
): IpcHandler => {
  return new IpcHandler(services, mainWindow, overlayWindow, onOverlayToggle);
};
