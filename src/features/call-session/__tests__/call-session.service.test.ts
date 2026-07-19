import { CallSessionService } from '../call-session.service';
import { createStreamingEngine } from '../../streaming/streaming-engine';
import { createLogger } from '../../../lib/logger';
import { CallPlatform, EVENT_NAMES } from '@sales-copilot/shared';

describe('CallSessionService', () => {
  let service: CallSessionService;
  let streamingEngine = createStreamingEngine(createLogger('test'));
  let logger = createLogger('test');

  beforeEach(() => {
    service = new CallSessionService(streamingEngine, logger);
  });

  afterEach(() => {
    service.clear();
    streamingEngine.clear();
  });

  describe('start', () => {
    it('should start a call', async () => {
      const call = await service.start({
        platform: 'zoom',
        participants: [{ id: '1', name: 'John', role: 'host' }],
      });

      expect(call.id).toBeDefined();
      expect(call.platform).toBe('zoom');
      expect(call.status).toBe('active');
      expect(call.startedAt).toBeDefined();
    });

    it('should emit CALL_STARTED event', async () => {
      let eventEmitted = false;

      streamingEngine.on(EVENT_NAMES.CALL_STARTED, () => {
        eventEmitted = true;
      });

      await service.start({ platform: 'google-meet' });

      expect(eventEmitted).toBe(true);
    });

    it('should prevent multiple concurrent calls', async () => {
      await service.start({ platform: 'zoom' });

      await expect(service.start({ platform: 'teams' })).rejects.toThrow(
        'Call already in progress',
      );
    });
  });

  describe('pause', () => {
    it('should pause a call', async () => {
      const call = await service.start({ platform: 'zoom' });
      await service.pause(call.id);

      const status = service.getStatus(call.id);
      expect(status).toBe('recording');
    });

    it('should emit CALL_PAUSED event', async () => {
      let eventEmitted = false;
      const call = await service.start({ platform: 'zoom' });

      streamingEngine.on(EVENT_NAMES.CALL_PAUSED, () => {
        eventEmitted = true;
      });

      await service.pause(call.id);

      expect(eventEmitted).toBe(true);
    });

    it('should throw error for unknown call', async () => {
      await expect(service.pause('unknown-id')).rejects.toThrow('Call not found');
    });
  });

  describe('resume', () => {
    it('should resume a paused call', async () => {
      const call = await service.start({ platform: 'zoom' });
      await service.pause(call.id);
      await service.resume(call.id);

      const status = service.getStatus(call.id);
      expect(status).toBe('active');
    });

    it('should emit CALL_RESUMED event', async () => {
      let eventEmitted = false;
      const call = await service.start({ platform: 'zoom' });
      await service.pause(call.id);

      streamingEngine.on(EVENT_NAMES.CALL_RESUMED, () => {
        eventEmitted = true;
      });

      await service.resume(call.id);

      expect(eventEmitted).toBe(true);
    });
  });

  describe('stop', () => {
    it('should stop a call', async () => {
      const call = await service.start({ platform: 'zoom' });
      const stoppedCall = await service.stop(call.id);

      expect(stoppedCall.status).toBe('processing');
      expect(stoppedCall.endedAt).toBeDefined();
      expect(stoppedCall.duration).toBeGreaterThan(0);
    });

    it('should emit CALL_ENDED event', async () => {
      let eventEmitted = false;
      const call = await service.start({ platform: 'zoom' });

      streamingEngine.on(EVENT_NAMES.CALL_ENDED, () => {
        eventEmitted = true;
      });

      await service.stop(call.id);

      expect(eventEmitted).toBe(true);
    });

    it('should clear current call ID', async () => {
      const call = await service.start({ platform: 'zoom' });
      expect(service.getCurrentCallId()).toBe(call.id);

      await service.stop(call.id);
      expect(service.getCurrentCallId()).toBeNull();
    });
  });

  describe('getStatus', () => {
    it('should return call status', async () => {
      const call = await service.start({ platform: 'zoom' });
      const status = service.getStatus(call.id);
      expect(status).toBe('active');
    });

    it('should return null for unknown call', () => {
      const status = service.getStatus('unknown-id');
      expect(status).toBeNull();
    });
  });

  describe('isCallActive', () => {
    it('should return true for active call', async () => {
      const call = await service.start({ platform: 'zoom' });
      expect(service.isCallActive(call.id)).toBe(true);
    });

    it('should return false for stopped call', async () => {
      const call = await service.start({ platform: 'zoom' });
      await service.stop(call.id);
      expect(service.isCallActive(call.id)).toBe(false);
    });
  });

  describe('getAllSessions', () => {
    it('should return all sessions', async () => {
      await service.start({ platform: 'zoom' });
      await service.start({ platform: 'google-meet' });

      const sessions = service.getAllSessions();
      expect(sessions.length).toBe(2);
    });
  });

  describe('clear', () => {
    it('should clear all sessions', async () => {
      await service.start({ platform: 'zoom' });
      service.clear();

      const sessions = service.getAllSessions();
      expect(sessions.length).toBe(0);
    });
  });
});
