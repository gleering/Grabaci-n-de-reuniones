import { ILogger, LogLevel } from '@sales-copilot/shared';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  context?: Record<string, any>;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

export class Logger implements ILogger {
  private logLevel: LogLevel;
  private readonly levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];

  constructor(
    private module: string,
    logLevel: LogLevel = 'info',
  ) {
    this.logLevel = logLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levels.indexOf(level) >= this.levels.indexOf(this.logLevel);
  }

  private formatEntry(level: LogLevel, message: string, context?: Record<string, any>): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      module: this.module,
      message,
      context,
    };
  }

  private formatLog(entry: LogEntry): string {
    const { timestamp, level, module, message, context } = entry;
    const prefix = `[${timestamp}] [${level.toUpperCase()}] [${module}]`;
    const contextStr = context ? ` ${JSON.stringify(context)}` : '';
    return `${prefix} ${message}${contextStr}`;
  }

  debug(message: string, context?: Record<string, any>): void {
    if (this.shouldLog('debug')) {
      const entry = this.formatEntry('debug', message, context);
      console.debug(this.formatLog(entry));
    }
  }

  info(message: string, context?: Record<string, any>): void {
    if (this.shouldLog('info')) {
      const entry = this.formatEntry('info', message, context);
      console.info(this.formatLog(entry));
    }
  }

  warn(message: string, context?: Record<string, any>): void {
    if (this.shouldLog('warn')) {
      const entry = this.formatEntry('warn', message, context);
      console.warn(this.formatLog(entry));
    }
  }

  error(message: string, error?: Error, context?: Record<string, any>): void {
    if (this.shouldLog('error')) {
      const entry: LogEntry = this.formatEntry('error', message, context);

      if (error) {
        entry.error = {
          name: error.name,
          message: error.message,
          stack: error.stack,
        };
      }

      console.error(this.formatLog(entry));

      if (error) {
        console.error(error);
      }
    }
  }

  setLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  getLevel(): LogLevel {
    return this.logLevel;
  }
}

export const createLogger = (module: string, level: LogLevel = 'info'): ILogger => {
  return new Logger(module, level);
};
