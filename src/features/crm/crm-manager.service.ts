import { ICRMProvider, CRMProvider, CRMSyncResult, ILogger } from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';

export interface CallData {
  callId: string;
  transcript: string;
  summary: string;
  participants: string[];
  platform: string;
}

export class CRMManager {
  private providers = new Map<CRMProvider, ICRMProvider>();
  private enabledProviders = new Set<CRMProvider>();

  constructor(
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {}

  registerProvider(type: CRMProvider, provider: ICRMProvider): void {
    this.providers.set(type, provider);
    this.logger.info('CRM provider registered', { provider: type });
  }

  enableProvider(type: CRMProvider): void {
    if (!this.providers.has(type)) {
      throw new Error(`Provider not registered: ${type}`);
    }

    this.enabledProviders.add(type);
    this.logger.info('CRM provider enabled', { provider: type });
  }

  disableProvider(type: CRMProvider): void {
    this.enabledProviders.delete(type);
    this.logger.info('CRM provider disabled', { provider: type });
  }

  isEnabled(type: CRMProvider): boolean {
    return this.enabledProviders.has(type);
  }

  async sync(callData: CallData): Promise<CRMSyncResult> {
    if (this.enabledProviders.size === 0) {
      this.logger.warn('No CRM providers enabled', { callId: callData.callId });
      return {
        success: true,
        contactsCreated: 0,
        contactsUpdated: 0,
        dealsCreated: 0,
        dealsUpdated: 0,
      };
    }

    this.streamingEngine.emit(EVENT_NAMES.CRM_SYNC_STARTED, {
      callId: callData.callId,
      providers: Array.from(this.enabledProviders),
    });

    const results = {
      success: true,
      contactsCreated: 0,
      contactsUpdated: 0,
      dealsCreated: 0,
      dealsUpdated: 0,
      errors: [] as string[],
    };

    for (const providerType of this.enabledProviders) {
      const provider = this.providers.get(providerType);
      if (!provider) continue;

      try {
        this.logger.info('Syncing to CRM provider', {
          provider: providerType,
          callId: callData.callId,
        });

        await provider.sync(callData);

        this.logger.info('CRM sync completed', { provider: providerType });
      } catch (error) {
        const errorMsg = `${providerType}: ${(error as Error).message}`;
        results.errors?.push(errorMsg);
        this.logger.error('CRM sync failed', error as Error, {
          provider: providerType,
          callId: callData.callId,
        });
      }
    }

    if (results.errors && results.errors.length > 0) {
      results.success = false;
      this.streamingEngine.emit(EVENT_NAMES.CRM_SYNC_ERROR, {
        callId: callData.callId,
        errors: results.errors,
      });
    } else {
      this.streamingEngine.emit(EVENT_NAMES.CRM_SYNC_COMPLETED, {
        callId: callData.callId,
        results,
      });
    }

    return results;
  }

  getEnabledProviders(): CRMProvider[] {
    return Array.from(this.enabledProviders);
  }

  getAllProviders(): CRMProvider[] {
    return Array.from(this.providers.keys());
  }
}

export const createCRMManager = (
  streamingEngine: StreamingEngine,
  logger: ILogger,
): CRMManager => {
  return new CRMManager(streamingEngine, logger);
};
