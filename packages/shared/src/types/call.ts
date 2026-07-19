export type CallStatus = 'idle' | 'active' | 'recording' | 'processing' | 'complete';
export type CallPlatform = 'zoom' | 'google-meet' | 'teams' | 'other';
export type ParticipantRole = 'host' | 'guest';
export type SalesStage =
  | 'prospecting'
  | 'discovery'
  | 'pitch'
  | 'objection-handling'
  | 'closing'
  | 'follow-up';

export interface Participant {
  id: string;
  name: string;
  email?: string;
  role: ParticipantRole;
}

export interface Call {
  id: string;
  platform: CallPlatform;
  status: CallStatus;
  participants: Participant[];
  startedAt?: Date;
  endedAt?: Date;
  duration?: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
