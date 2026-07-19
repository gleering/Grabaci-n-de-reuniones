import { EventEmitter } from 'events';
import { EVENT_NAMES, EventName, ILogger } from '@sales-copilot/shared';

export interface StreamEvent<T = any> {
  name: EventName;
  data: T;
  timestamp: number;
  id: string;
}

export class StreamingEngine extends EventEmitter {
  private eventId = 0;
  private listeners = new Map<EventName, number>();

  constructor(private logger: ILogger) {
    super();
    this.setMaxListeners(100);
  }

  emit<T>(eventName: EventName, data?: T): boolean {
    const id = `evt-${++this.eventId}`;
    const timestamp = Date.now();

    this.logger.debug('Event emitted', {
      eventName,
      eventId: id,
      timestamp,
      dataKeys: data ? Object.keys(data) : undefined,
    });

    return super.emit(eventName, { name: eventName, data, timestamp, id } as StreamEvent<T>);
  }

  on<T>(
    eventName: EventName,
    listener: (event: StreamEvent<T>) => void | Promise<void>,
  ): this {
    const count = (this.listeners.get(eventName) || 0) + 1;
    this.listeners.set(eventName, count);

    this.logger.debug('Listener added', {
      eventName,
      totalListeners: count,
    });

    return super.on(eventName, listener);
  }

  once<T>(
    eventName: EventName,
    listener: (event: StreamEvent<T>) => void | Promise<void>,
  ): this {
    this.logger.debug('One-time listener added', { eventName });
    return super.once(eventName, listener);
  }

  off(eventName: EventName, listener: (...args: any[]) => void): this {
    const count = Math.max(0, (this.listeners.get(eventName) || 0) - 1);
    if (count === 0) {
      this.listeners.delete(eventName);
    } else {
      this.listeners.set(eventName, count);
    }

    this.logger.debug('Listener removed', {
      eventName,
      remainingListeners: count,
    });

    return super.off(eventName, listener);
  }

  getListenerCount(eventName: EventName): number {
    return this.listeners.get(eventName) || 0;
  }

  getAllListeners(): Record<string, number> {
    return Object.fromEntries(this.listeners);
  }

  clear(): void {
    this.removeAllListeners();
    this.listeners.clear();
    this.logger.info('Streaming engine cleared');
  }
}

export const createStreamingEngine = (logger: ILogger): StreamingEngine => {
  return new StreamingEngine(logger);
};
