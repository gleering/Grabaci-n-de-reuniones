import { ISettingsRepository, ILogger } from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';

export interface SettingSchema {
  key: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  required?: boolean;
  default?: any;
  validator?: (value: any) => boolean;
}

export class SettingsService {
  private schemas = new Map<string, SettingSchema>();
  private cache = new Map<string, any>();

  constructor(
    private repository: ISettingsRepository,
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {}

  registerSchema(schema: SettingSchema): void {
    this.schemas.set(schema.key, schema);
    this.logger.debug('Settings schema registered', { key: schema.key });
  }

  async get<T = any>(key: string): Promise<T | null> {
    // Check cache first
    if (this.cache.has(key)) {
      return this.cache.get(key) as T;
    }

    // Fetch from repository
    const value = await this.repository.get(key);

    if (value !== null) {
      this.cache.set(key, value);
    }

    return value as T;
  }

  async set<T = any>(key: string, value: T): Promise<void> {
    // Validate if schema exists
    const schema = this.schemas.get(key);
    if (schema) {
      if (schema.validator && !schema.validator(value)) {
        throw new Error(`Validation failed for setting: ${key}`);
      }

      if (schema.required && !value) {
        throw new Error(`Required setting cannot be empty: ${key}`);
      }
    }

    // Save to repository
    await this.repository.set(key, value);

    // Update cache
    this.cache.set(key, value);

    this.logger.info('Setting updated', { key });
    this.streamingEngine.emit(EVENT_NAMES.SETTINGS_CHANGED, {
      key,
      type: typeof value,
    });
  }

  async delete(key: string): Promise<boolean> {
    const deleted = await this.repository.delete(key);

    if (deleted) {
      this.cache.delete(key);
      this.logger.info('Setting deleted', { key });
    }

    return deleted;
  }

  async getAll(): Promise<Record<string, any>> {
    // Fetch all from repository
    const allSettings = await this.repository.getAll();

    // Update cache
    for (const [key, value] of Object.entries(allSettings)) {
      this.cache.set(key, value);
    }

    return allSettings;
  }

  async loadAll(): Promise<void> {
    const all = await this.getAll();
    this.logger.info('Settings loaded', { count: Object.keys(all).length });
  }

  clearCache(): void {
    this.cache.clear();
    this.logger.debug('Settings cache cleared');
  }

  validateRequired(): string[] {
    const errors: string[] = [];

    for (const [key, schema] of this.schemas.entries()) {
      if (schema.required) {
        const value = this.cache.get(key);
        if (!value) {
          errors.push(`Missing required setting: ${key}`);
        }
      }
    }

    return errors;
  }
}

export const createSettingsService = (
  repository: ISettingsRepository,
  streamingEngine: StreamingEngine,
  logger: ILogger,
): SettingsService => {
  return new SettingsService(repository, streamingEngine, logger);
};
