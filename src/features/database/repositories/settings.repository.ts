import sqlite3 from 'sqlite3';
import { ISettingsRepository, ILogger } from '@sales-copilot/shared';

export class SettingsRepository implements ISettingsRepository {
  constructor(
    private db: sqlite3.Database,
    private logger: ILogger,
  ) {}

  async get(key: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT value, data_type FROM settings WHERE key = ?';

      this.db.get(sql, [key], (err, row: any) => {
        if (err) {
          this.logger.error('Failed to get setting', err, { key });
          reject(err);
        } else if (row) {
          resolve(this.parseValue(row.value, row.data_type));
        } else {
          resolve(null);
        }
      });
    });
  }

  async set(key: string, value: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const dataType = typeof value;
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
      const now = new Date().toISOString();

      const sql = `
        INSERT OR REPLACE INTO settings (key, value, data_type, updated_at)
        VALUES (?, ?, ?, ?)
      `;

      this.db.run(sql, [key, stringValue, dataType, now], (err) => {
        if (err) {
          this.logger.error('Failed to set setting', err, { key });
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async delete(key: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM settings WHERE key = ?';

      this.db.run(sql, [key], (err) => {
        if (err) {
          this.logger.error('Failed to delete setting', err, { key });
          reject(err);
        } else {
          resolve(true);
        }
      });
    });
  }

  async getAll(): Promise<Record<string, any>> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT key, value, data_type FROM settings';

      this.db.all(sql, [], (err, rows: any[]) => {
        if (err) {
          this.logger.error('Failed to get all settings', err);
          reject(err);
        } else {
          const result: Record<string, any> = {};
          for (const row of rows || []) {
            result[row.key] = this.parseValue(row.value, row.data_type);
          }
          resolve(result);
        }
      });
    });
  }

  private parseValue(value: string, dataType: string): any {
    if (!value) return null;

    if (dataType === 'string') return value;
    if (dataType === 'number') return parseFloat(value);
    if (dataType === 'boolean') return value === 'true';
    if (dataType === 'object') {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }

    return value;
  }
}
