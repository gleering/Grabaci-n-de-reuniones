import { app, BrowserWindow, Menu, ipcMain } from 'electron';
import path from 'path';
import isDev from 'electron-is-dev';
import { createLogger } from '@sales-copilot/shared';
import { ILogger } from '@sales-copilot/shared';

export class SalesCopiloApp {
  private mainWindow: BrowserWindow | null = null;
  private overlayWindow: BrowserWindow | null = null;
  private logger: ILogger;
  private isDev: boolean;

  constructor() {
    this.logger = createLogger('ElectronApp', 'info');
    this.isDev = isDev;
  }

  async initialize(): Promise<void> {
    this.logger.info('Initializing Electron app');

    // Handle app events
    app.on('window-all-closed', () => this.onWindowAllClosed());
    app.on('activate', () => this.onActivate());

    // Create main window when app is ready
    await app.whenReady();
    this.createMainWindow();

    this.logger.info('Electron app initialized');
  }

  private createMainWindow(): void {
    this.logger.info('Creating main window');

    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    if (this.isDev) {
      // In development, load from Next.js dev server
      this.mainWindow.loadURL('http://localhost:3000');
      this.mainWindow.webContents.openDevTools();
    } else {
      // In production, load from built Next.js app
      this.mainWindow.loadFile(
        path.join(__dirname, '../../renderer/.next/standalone/pages/index.html'),
      );
    }

    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });

    this.createMenu();
  }

  createOverlayWindow(): void {
    if (this.overlayWindow) {
      this.overlayWindow.focus();
      return;
    }

    this.logger.info('Creating overlay window');

    this.overlayWindow = new BrowserWindow({
      width: 450,
      height: 700,
      minWidth: 350,
      minHeight: 400,
      alwaysOnTop: true,
      skipTaskbar: false,
      frame: true,
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    if (this.isDev) {
      this.overlayWindow.loadURL('http://localhost:3000/overlay');
      this.overlayWindow.webContents.openDevTools({ mode: 'detach' });
    } else {
      this.overlayWindow.loadFile(
        path.join(__dirname, '../../renderer/.next/standalone/pages/overlay.html'),
      );
    }

    this.overlayWindow.once('ready-to-show', () => {
      if (this.overlayWindow) {
        this.overlayWindow.show();
      }
    });

    this.overlayWindow.on('closed', () => {
      this.overlayWindow = null;
    });
  }

  private createMenu(): void {
    const template: any[] = [
      {
        label: 'File',
        submenu: [
          {
            label: 'Exit',
            accelerator: 'CmdOrCtrl+Q',
            click: () => {
              app.quit();
            },
          },
        ],
      },
      {
        label: 'View',
        submenu: [
          {
            label: 'Toggle Overlay',
            accelerator: 'CmdOrCtrl+Shift+O',
            click: () => {
              if (this.overlayWindow) {
                this.overlayWindow.close();
              } else {
                this.createOverlayWindow();
              }
            },
          },
          { type: 'separator' },
          { role: 'reload' },
          { role: 'forceReload' },
          { role: 'toggleDevTools' },
        ],
      },
      {
        label: 'Help',
        submenu: [
          {
            label: 'About',
            click: () => {
              this.logger.info('About clicked');
            },
          },
        ],
      },
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  private onWindowAllClosed(): void {
    // On macOS, apps stay active until explicitly quit
    if (process.platform !== 'darwin') {
      app.quit();
    }
  }

  private onActivate(): void {
    // On macOS, re-create window when dock icon is clicked
    if (this.mainWindow === null) {
      this.createMainWindow();
    }
  }

  getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }

  getOverlayWindow(): BrowserWindow | null {
    return this.overlayWindow;
  }
}

export const createApp = (): SalesCopiloApp => new SalesCopiloApp();
