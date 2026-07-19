import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { ILogger } from '@sales-copilot/shared';

interface Migration {
  name: string;
  sql: string;
}

export class MigrationRunner {
  private migrations: Migration[] = [];

  constructor(
    private db: sqlite3.Database,
    private logger: ILogger,
  ) {
    this.loadMigrations();
  }

  private loadMigrations(): void {
    const migrationsDir = path.join(__dirname);

    // Load migrations in order
    const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql'));
    files.sort();

    for (const file of files) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      this.migrations.push({
        name: file,
        sql,
      });
    }

    this.logger.debug('Loaded migrations', { count: this.migrations.length });
  }

  async runAll(): Promise<void> {
    // Create migrations table
    await this.createMigrationsTable();

    // Get applied migrations
    const applied = await this.getAppliedMigrations();

    // Run pending migrations
    for (const migration of this.migrations) {
      if (!applied.includes(migration.name)) {
        await this.runMigration(migration);
      }
    }

    this.logger.info('All migrations completed');
  }

  private createMigrationsTable(): Promise<void> {
    return new Promise((resolve, reject) => {
      const sql = `
        CREATE TABLE IF NOT EXISTS _migrations (
          name TEXT PRIMARY KEY,
          applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;

      this.db.run(sql, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  private getAppliedMigrations(): Promise<string[]> {
    return new Promise((resolve, reject) => {
      this.db.all('SELECT name FROM _migrations', (err, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          resolve((rows || []).map((r) => r.name));
        }
      });
    });
  }

  private runMigration(migration: Migration): Promise<void> {
    return new Promise((resolve, reject) => {
      this.logger.info(`Running migration: ${migration.name}`);

      this.db.serialize(() => {
        this.db.run(migration.sql, (err) => {
          if (err) {
            this.logger.error(`Migration failed: ${migration.name}`, err);
            reject(err);
          } else {
            this.db.run(
              'INSERT INTO _migrations (name) VALUES (?)',
              [migration.name],
              (err) => {
                if (err) {
                  reject(err);
                } else {
                  this.logger.info(`Migration applied: ${migration.name}`);
                  resolve();
                }
              },
            );
          }
        });
      });
    });
  }
}
