import sqlite3 from 'sqlite3';
import { ITranscriptRepository, ILogger } from '@sales-copilot/shared';
import { v4 as uuidv4 } from 'uuid';

export class TranscriptRepository implements ITranscriptRepository {
  constructor(
    private db: sqlite3.Database,
    private logger: ILogger,
  ) {}

  async save(callId: string, content: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const id = uuidv4();
      const now = new Date().toISOString();

      const sql = `
        INSERT OR REPLACE INTO transcripts (id, call_id, content, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `;

      this.db.run(sql, [id, callId, content, now, now], (err) => {
        if (err) {
          this.logger.error('Failed to save transcript', err, { callId });
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async findByCallId(callId: string): Promise<string | null> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT content FROM transcripts WHERE call_id = ?';

      this.db.get(sql, [callId], (err, row: any) => {
        if (err) {
          this.logger.error('Failed to find transcript', err, { callId });
          reject(err);
        } else {
          resolve(row ? row.content : null);
        }
      });
    });
  }

  async delete(callId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM transcripts WHERE call_id = ?';

      this.db.run(sql, [callId], (err) => {
        if (err) {
          this.logger.error('Failed to delete transcript', err, { callId });
          reject(err);
        } else {
          resolve(true);
        }
      });
    });
  }
}
