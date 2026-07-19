import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({
  path: process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local',
});

export type Environment = 'development' | 'production' | 'test';
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface AppConfig {
  env: Environment;
  isDevelopment: boolean;
  isProduction: boolean;
  logLevel: LogLevel;

  // API Keys
  openai: {
    apiKey: string;
  };

  deepgram: {
    apiKey: string;
  };

  assemblyAI: {
    apiKey: string;
  };

  // CRM
  hubspot: {
    apiKey: string;
  };

  salesforce: {
    clientId: string;
    clientSecret: string;
  };

  pipedrive: {
    apiKey: string;
  };

  // Database
  database: {
    path: string;
    type: 'sqlite' | 'postgres';
  };

  // Audio
  audio: {
    sampleRate: number;
    channels: number;
  };

  // UI
  overlay: {
    width: number;
    height: number;
    alwaysOnTop: boolean;
  };

  // Analytics
  analytics: {
    enabled: boolean;
  };
}

const getEnvironment = (): Environment => {
  const env = process.env.NODE_ENV;
  if (env === 'production' || env === 'development' || env === 'test') {
    return env;
  }
  return 'development';
};

const getLogLevel = (): LogLevel => {
  const level = process.env.LOG_LEVEL;
  if (level === 'debug' || level === 'info' || level === 'warn' || level === 'error') {
    return level;
  }
  return 'info';
};

const getNumberEnv = (key: string, defaultValue: number): number => {
  const value = process.env[key];
  if (value === undefined) {
    return defaultValue;
  }
  const num = parseInt(value, 10);
  return isNaN(num) ? defaultValue : num;
};

const getBooleanEnv = (key: string, defaultValue: boolean): boolean => {
  const value = process.env[key];
  if (value === undefined) {
    return defaultValue;
  }
  return value === 'true' || value === '1' || value === 'yes';
};

export const config: AppConfig = {
  env: getEnvironment(),
  isDevelopment: getEnvironment() === 'development',
  isProduction: getEnvironment() === 'production',
  logLevel: getLogLevel(),

  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
  },

  deepgram: {
    apiKey: process.env.DEEPGRAM_API_KEY || '',
  },

  assemblyAI: {
    apiKey: process.env.ASSEMBLY_AI_API_KEY || '',
  },

  hubspot: {
    apiKey: process.env.HUBSPOT_API_KEY || '',
  },

  salesforce: {
    clientId: process.env.SALESFORCE_CLIENT_ID || '',
    clientSecret: process.env.SALESFORCE_CLIENT_SECRET || '',
  },

  pipedrive: {
    apiKey: process.env.PIPEDRIVE_API_KEY || '',
  },

  database: {
    path: process.env.DB_PATH || './data/sales-copilot.db',
    type: (process.env.DB_TYPE as 'sqlite' | 'postgres') || 'sqlite',
  },

  audio: {
    sampleRate: getNumberEnv('AUDIO_SAMPLE_RATE', 16000),
    channels: getNumberEnv('AUDIO_CHANNELS', 1),
  },

  overlay: {
    width: getNumberEnv('OVERLAY_WIDTH', 400),
    height: getNumberEnv('OVERLAY_HEIGHT', 600),
    alwaysOnTop: getBooleanEnv('OVERLAY_ALWAYS_ON_TOP', true),
  },

  analytics: {
    enabled: getBooleanEnv('TELEMETRY_ENABLED', true),
  },
};

export const validateConfig = (cfg: AppConfig): string[] => {
  const errors: string[] = [];

  if (cfg.isProduction) {
    if (!cfg.openai.apiKey) {
      errors.push('OPENAI_API_KEY is required in production');
    }
    if (!cfg.database.path) {
      errors.push('DB_PATH is required in production');
    }
  }

  return errors;
};
