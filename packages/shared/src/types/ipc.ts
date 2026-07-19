export interface IPCMessage<T = any> {
  channel: string;
  payload: T;
  responseId?: string;
  timestamp: number;
}

export interface IPCResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}
