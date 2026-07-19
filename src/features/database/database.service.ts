import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import {
  IDatabase,
  ICallRepository,
  ITranscriptRepository,
  ISummaryRepository,
  ISettingsRepository,
  ILogger,
} from '@sales-copilot/shared';
import { CallRepository } from './repositories/call.repository';
import { TranscriptRepository } from './repositories/transcript.repository';
import { SummaryRepository } from './repositories/summary.repository';
import { SettingsRepository } from './repositories/settings.repository';
import { MigrationRunner } from './migrations/migration-runner';

export interface DatabaseConfig {
  path: string;
  logger: ILogger;
  verbose?: boolean;
}

export class DatabaseService implements IDatabase {
  private db: sqlite3.Database | null = null;
  private readonly logger: ILogger;
  private readonly dbPath: string;
  private readonly verbose: boolean;

  callRepository!: ICallRepository;
  transcriptRepository!: ITranscriptRepository;
  summaryRepository!: ISummaryRepository;
  settingsRepository!: ISettingsRepository;

  constructor(config: DatabaseConfig) {
    this.logger = config.logger;
    this.dbPath = config.path;
    this.verbose = config.verbose ?? false;

    if (this.verbose) {
      sqlite3.verbose();
    }
  }

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Ensure directory exists
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // Open database
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          this.logger.error('Failed to open database', err);
          reject(err);
        } else {
          this.logger.info('Database connected', { path: this.dbPath });

          // Enable foreign keys
          this.db!.run('PRAGMA foreign_keys = ON', (err) => {
            if (err) {
              this.logger.error('Failed to enable foreign keys', err);
              reject(err);
            } else {
              // Initialize repositories
              this.initializeRepositories();
              resolve();
            }
          });
        }
      });
    });
  }

  private initializeRepositories(): void {
    this.callRepository = new CallRepository(this.db!, this.logger);
    this.transcriptRepository = new TranscriptRepository(this.db!, this.logger);
    this.summaryRepository = new SummaryRepository(this.db!, this.logger);
    this.settingsRepository = new SettingsRepository(this.db!, this.logger);
  }

  async runMigrations(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const runner = new MigrationRunner(this.db, this.logger);
    await runner.runAll();
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }

      this.db.close((err) => {
        if (err) {
          this.logger.error('Failed to close database', err);
          reject(err);
        } else {
          this.logger.info('Database closed');
          this.db = null;
          resolve();
        }
      });
    });
  }

  private run(sql: string, params: any[] = []): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.run(sql, params, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  private get(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.get(sql, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  private all(sql: string, params: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.all(sql, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows || []);
        }
      });
    });
  }
}
