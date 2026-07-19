import { Call } from '../types';

export interface IRepository<T> {
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  findById(id: string): Promise<T | null>;
  findAll(limit?: number, offset?: number): Promise<T[]>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<boolean>;
}

export interface ICallRepository extends IRepository<Call> {
  findByStatus(status: string): Promise<Call[]>;
  findByPlatform(platform: string): Promise<Call[]>;
  findRecent(days: number): Promise<Call[]>;
}

export interface ITranscriptRepository {
  save(callId: string, content: string): Promise<void>;
  findByCallId(callId: string): Promise<string | null>;
  delete(callId: string): Promise<boolean>;
}

export interface ISummaryRepository {
  save(callId: string, summary: any): Promise<void>;
  findByCallId(callId: string): Promise<any | null>;
  delete(callId: string): Promise<boolean>;
}

export interface ISettingsRepository {
  get(key: string): Promise<any>;
  set(key: string, value: any): Promise<void>;
  delete(key: string): Promise<boolean>;
  getAll(): Promise<Record<string, any>>;
}

export interface IDatabase {
  initialize(): Promise<void>;
  close(): Promise<void>;
  runMigrations(): Promise<void>;
  callRepository: ICallRepository;
  transcriptRepository: ITranscriptRepository;
  summaryRepository: ISummaryRepository;
  settingsRepository: ISettingsRepository;
}
