import sqlite3 from 'sqlite3';
import { Call, ICallRepository, ILogger } from '@sales-copilot/shared';
import { v4 as uuidv4 } from 'uuid';

export class CallRepository implements ICallRepository {
  constructor(
    private db: sqlite3.Database,
    private logger: ILogger,
  ) {}

  async create(data: Omit<Call, 'id' | 'createdAt' | 'updatedAt'>): Promise<Call> {
    const id = uuidv4();
    const now = new Date();

    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO calls (id, platform, status, started_at, ended_at, duration, metadata, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        id,
        data.platform,
        data.status,
        data.startedAt?.toISOString() || null,
        data.endedAt?.toISOString() || null,
        data.duration || null,
        data.metadata ? JSON.stringify(data.metadata) : null,
        now.toISOString(),
        now.toISOString(),
      ];

      this.db.run(sql, params, (err) => {
        if (err) {
          this.logger.error('Failed to create call', err, { data });
          reject(err);
        } else {
          resolve({
            id,
            ...data,
            createdAt: now,
            updatedAt: now,
          });
        }
      });
    });
  }

  async findById(id: string): Promise<Call | null> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM calls WHERE id = ?';

      this.db.get(sql, [id], (err, row: any) => {
        if (err) {
          this.logger.error('Failed to find call by id', err, { id });
          reject(err);
        } else {
          resolve(row ? this.mapRow(row) : null);
        }
      });
    });
  }

  async findAll(limit: number = 100, offset: number = 0): Promise<Call[]> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM calls ORDER BY created_at DESC LIMIT ? OFFSET ?';

      this.db.all(sql, [limit, offset], (err, rows: any[]) => {
        if (err) {
          this.logger.error('Failed to find all calls', err);
          reject(err);
        } else {
          resolve((rows || []).map((row) => this.mapRow(row)));
        }
      });
    });
  }

  async update(id: string, data: Partial<Call>): Promise<Call> {
    return new Promise(async (resolve, reject) => {
      const now = new Date();
      const updates: string[] = [];
      const params: any[] = [];

      if (data.status !== undefined) {
        updates.push('status = ?');
        params.push(data.status);
      }
      if (data.endedAt !== undefined) {
        updates.push('ended_at = ?');
        params.push(data.endedAt?.toISOString() || null);
      }
      if (data.duration !== undefined) {
        updates.push('duration = ?');
        params.push(data.duration);
      }
      if (data.metadata !== undefined) {
        updates.push('metadata = ?');
        params.push(data.metadata ? JSON.stringify(data.metadata) : null);
      }

      updates.push('updated_at = ?');
      params.push(now.toISOString());
      params.push(id);

      if (updates.length === 1) {
        // Only updated_at, just return existing
        const existing = await this.findById(id);
        if (!existing) {
          reject(new Error(`Call not found: ${id}`));
        } else {
          resolve(existing);
        }
        return;
      }

      const sql = `UPDATE calls SET ${updates.join(', ')} WHERE id = ?`;

      this.db.run(sql, params, (err) => {
        if (err) {
          this.logger.error('Failed to update call', err, { id, data });
          reject(err);
        } else {
          this.findById(id).then(resolve).catch(reject);
        }
      });
    });
  }

  async delete(id: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM calls WHERE id = ?';

      this.db.run(sql, [id], (err) => {
        if (err) {
          this.logger.error('Failed to delete call', err, { id });
          reject(err);
        } else {
          resolve(true);
        }
      });
    });
  }

  async findByStatus(status: string): Promise<Call[]> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM calls WHERE status = ? ORDER BY created_at DESC';

      this.db.all(sql, [status], (err, rows: any[]) => {
        if (err) {
          this.logger.error('Failed to find calls by status', err, { status });
          reject(err);
        } else {
          resolve((rows || []).map((row) => this.mapRow(row)));
        }
      });
    });
  }

  async findByPlatform(platform: string): Promise<Call[]> {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM calls WHERE platform = ? ORDER BY created_at DESC';

      this.db.all(sql, [platform], (err, rows: any[]) => {
        if (err) {
          this.logger.error('Failed to find calls by platform', err, { platform });
          reject(err);
        } else {
          resolve((rows || []).map((row) => this.mapRow(row)));
        }
      });
    });
  }

  async findRecent(days: number): Promise<Call[]> {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT * FROM calls
        WHERE created_at >= datetime('now', ? || ' days')
        ORDER BY created_at DESC
      `;

      this.db.all(sql, [-days], (err, rows: any[]) => {
        if (err) {
          this.logger.error('Failed to find recent calls', err, { days });
          reject(err);
        } else {
          resolve((rows || []).map((row) => this.mapRow(row)));
        }
      });
    });
  }

  private mapRow(row: any): Call {
    return {
      id: row.id,
      platform: row.platform,
      status: row.status,
      participants: [], // TODO: Load from participants table in future
      startedAt: row.started_at ? new Date(row.started_at) : undefined,
      endedAt: row.ended_at ? new Date(row.ended_at) : undefined,
      duration: row.duration,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
