import { v4 as uuidv4 } from 'uuid';
import {
  Call,
  CallStatus,
  CallPlatform,
  Participant,
  ILogger,
  EVENT_NAMES,
} from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';

export interface StartCallOptions {
  platform: CallPlatform;
  participants?: Participant[];
  metadata?: Record<string, any>;
}

export interface CallSession extends Call {
  isActive: boolean;
  startTime?: Date;
}

export class CallSessionService {
  private sessions = new Map<string, CallSession>();
  private currentCallId: string | null = null;

  constructor(
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {}

  async start(options: StartCallOptions): Promise<Call> {
    if (this.currentCallId) {
      throw new Error(`Call already in progress: ${this.currentCallId}`);
    }

    const id = uuidv4();
    const now = new Date();

    const call: CallSession = {
      id,
      platform: options.platform,
      status: 'active',
      participants: options.participants || [],
      startedAt: now,
      metadata: options.metadata,
      createdAt: now,
      updatedAt: now,
      isActive: true,
      startTime: now,
    };

    this.sessions.set(id, call);
    this.currentCallId = id;

    this.logger.info('Call started', {
      callId: id,
      platform: options.platform,
      participantCount: call.participants.length,
    });

    this.streamingEngine.emit(EVENT_NAMES.CALL_STARTED, {
      callId: id,
      platform: options.platform,
      participantCount: call.participants.length,
    });

    return this.getCallWithoutInternalFields(call);
  }

  async pause(callId: string): Promise<void> {
    const session = this.sessions.get(callId);
    if (!session) {
      throw new Error(`Call not found: ${callId}`);
    }

    session.status = 'recording';
    session.updatedAt = new Date();

    this.logger.info('Call paused', { callId });
    this.streamingEngine.emit(EVENT_NAMES.CALL_PAUSED, { callId });
  }

  async resume(callId: string): Promise<void> {
    const session = this.sessions.get(callId);
    if (!session) {
      throw new Error(`Call not found: ${callId}`);
    }

    session.status = 'active';
    session.updatedAt = new Date();

    this.logger.info('Call resumed', { callId });
    this.streamingEngine.emit(EVENT_NAMES.CALL_RESUMED, { callId });
  }

  async stop(callId: string): Promise<Call> {
    const session = this.sessions.get(callId);
    if (!session) {
      throw new Error(`Call not found: ${callId}`);
    }

    const now = new Date();
    session.status = 'processing';
    session.endedAt = now;
    session.duration = now.getTime() - session.startTime!.getTime();
    session.isActive = false;
    session.updatedAt = now;

    this.currentCallId = null;

    this.logger.info('Call stopped', {
      callId,
      duration: session.duration,
    });

    this.streamingEngine.emit(EVENT_NAMES.CALL_ENDED, {
      callId,
      duration: session.duration,
    });

    return this.getCallWithoutInternalFields(session);
  }

  getSession(callId: string): CallSession | undefined {
    return this.sessions.get(callId);
  }

  getCurrentCallId(): string | null {
    return this.currentCallId;
  }

  getStatus(callId: string): CallStatus | null {
    const session = this.sessions.get(callId);
    return session ? session.status : null;
  }

  isCallActive(callId: string): boolean {
    const session = this.sessions.get(callId);
    return session ? session.isActive : false;
  }

  getAllSessions(): Call[] {
    return Array.from(this.sessions.values()).map((s) =>
      this.getCallWithoutInternalFields(s),
    );
  }

  async deleteSession(callId: string): Promise<boolean> {
    if (this.currentCallId === callId) {
      throw new Error('Cannot delete active call session');
    }

    const deleted = this.sessions.delete(callId);

    if (deleted) {
      this.logger.info('Call session deleted', { callId });
    }

    return deleted;
  }

  clear(): void {
    if (this.currentCallId) {
      this.logger.warn('Clearing sessions while call is active', {
        callId: this.currentCallId,
      });
    }

    this.sessions.clear();
    this.currentCallId = null;
    this.logger.info('All call sessions cleared');
  }

  private getCallWithoutInternalFields(session: CallSession): Call {
    const { isActive, startTime, ...call } = session;
    return call;
  }
}

export const createCallSessionService = (
  streamingEngine: StreamingEngine,
  logger: ILogger,
): CallSessionService => {
  return new CallSessionService(streamingEngine, logger);
};
