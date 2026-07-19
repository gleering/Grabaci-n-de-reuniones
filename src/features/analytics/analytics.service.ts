import { ILogger } from '@sales-copilot/shared';

export interface Event {
  name: string;
  timestamp: Date;
  context?: Record<string, any>;
  duration?: number;
}

export interface Metric {
  name: string;
  value: number;
  timestamp: Date;
  context?: Record<string, any>;
}

export class AnalyticsService {
  private events: Event[] = [];
  private metrics: Metric[] = [];
  private maxEvents = 10000;

  constructor(
    private logger: ILogger,
    private enabled = true,
  ) {}

  trackEvent(name: string, context?: Record<string, any>): void {
    if (!this.enabled) return;

    const event: Event = {
      name,
      timestamp: new Date(),
      context,
    };

    this.events.push(event);

    // Keep only recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    this.logger.debug('Event tracked', { eventName: name, context });
  }

  trackError(error: Error, context?: Record<string, any>): void {
    if (!this.enabled) return;

    this.trackEvent('error', {
      error: error.message,
      errorName: error.name,
      ...context,
    });

    this.logger.error('Error tracked', error, context);
  }

  trackPerformance(metric: string, value: number, context?: Record<string, any>): void {
    if (!this.enabled) return;

    const m: Metric = {
      name: metric,
      value,
      timestamp: new Date(),
      context,
    };

    this.metrics.push(m);

    // Keep only recent metrics
    if (this.metrics.length > this.maxEvents) {
      this.metrics = this.metrics.slice(-this.maxEvents);
    }

    this.logger.debug('Performance metric tracked', { metric, value, context });
  }

  getEvents(limit: number = 100): Event[] {
    return this.events.slice(-limit);
  }

  getMetrics(limit: number = 100): Metric[] {
    return this.metrics.slice(-limit);
  }

  getEventsByName(name: string, limit: number = 100): Event[] {
    return this.events.filter((e) => e.name === name).slice(-limit);
  }

  getMetricStats(name: string): { min: number; max: number; avg: number; count: number } | null {
    const metrics = this.metrics.filter((m) => m.name === name);

    if (metrics.length === 0) {
      return null;
    }

    const values = metrics.map((m) => m.value);
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      min: Math.min(...values),
      max: Math.max(...values),
      avg: sum / values.length,
      count: values.length,
    };
  }

  clear(): void {
    this.events = [];
    this.metrics = [];
    this.logger.info('Analytics data cleared');
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  exportData(): { events: Event[]; metrics: Metric[] } {
    return {
      events: [...this.events],
      metrics: [...this.metrics],
    };
  }
}

export const createAnalyticsService = (
  logger: ILogger,
  enabled = true,
): AnalyticsService => {
  return new AnalyticsService(logger, enabled);
};
