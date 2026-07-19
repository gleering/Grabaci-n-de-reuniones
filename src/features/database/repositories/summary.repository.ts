import sqlite3 from 'sqlite3';
import { ISummaryRepository, ILogger } from '@sales-copilot/shared';
import { v4 as uuidv4 } from 'uuid';

export class SummaryRepository implements ISummaryRepository {
  constructor(
    private db: sqlite3.Database,
    private logger: ILogger,
  ) {}

  async save(callId: string, summary: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const id = uuidv4();
      const now = new Date().toISOString();

      const sql = `
        INSERT OR REPLACE INTO summaries
        (id, call_id, executive_summary, key_takeaways, action_items, next_steps,
         sales_stage, detected_objections, suggested_questions, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const params = [
        id,
        callId,
        summary.executiveSummary || null,
        summary.keyTakeaways ? JSON.stringify(summary.keyTakeaways) : null,
        summary.actionItems ? JSON.stringify(summary.actionItems) : null,
        summary.nextSteps ? JSON.stringify(summary.nextSteps) : null,
        summary.salesStage || null,
        summary.detectedObjections ? JSON.stringify(summary.detectedObjections) : null,
        summary.suggestedQuestions ? JSON.stringify(summary.suggestedQuestions) : null,
        now,
      ];

      this.db.run(sql, params, (err) => {
        if (err) {
          this.logger.error('Failed to save summary', err, { callId });
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async findByCallId(callId: string): Promise<any | null> {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT
          id, call_id, executive_summary, key_takeaways, action_items, next_steps,
          sales_stage, detected_objections, suggested_questions, created_at
        FROM summaries
        WHERE call_id = ?
      `;

      this.db.get(sql, [callId], (err, row: any) => {
        if (err) {
          this.logger.error('Failed to find summary', err, { callId });
          reject(err);
        } else if (row) {
          resolve(this.mapRow(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  async delete(callId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM summaries WHERE call_id = ?';

      this.db.run(sql, [callId], (err) => {
        if (err) {
          this.logger.error('Failed to delete summary', err, { callId });
          reject(err);
        } else {
          resolve(true);
        }
      });
    });
  }

  private mapRow(row: any): any {
    return {
      id: row.id,
      callId: row.call_id,
      executiveSummary: row.executive_summary,
      keyTakeaways: row.key_takeaways ? JSON.parse(row.key_takeaways) : [],
      actionItems: row.action_items ? JSON.parse(row.action_items) : [],
      nextSteps: row.next_steps ? JSON.parse(row.next_steps) : [],
      salesStage: row.sales_stage,
      detectedObjections: row.detected_objections
        ? JSON.parse(row.detected_objections)
        : [],
      suggestedQuestions: row.suggested_questions
        ? JSON.parse(row.suggested_questions)
        : [],
      createdAt: new Date(row.created_at),
    };
  }
}
