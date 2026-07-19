import { StreamingEngine } from '../streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';
import { createLogger } from '../../../lib/logger';

describe('StreamingEngine', () => {
  let engine: StreamingEngine;
  let logger = createLogger('test');

  beforeEach(() => {
    engine = new StreamingEngine(logger);
  });

  afterEach(() => {
    engine.clear();
  });

  describe('emit and on', () => {
    it('should emit events', (done) => {
      engine.on(EVENT_NAMES.CALL_STARTED, (event) => {
        expect(event.data).toEqual({ callId: '123' });
        expect(event.timestamp).toBeGreaterThan(0);
        expect(event.id).toBeDefined();
        done();
      });

      engine.emit(EVENT_NAMES.CALL_STARTED, { callId: '123' });
    });

    it('should emit multiple events', (done) => {
      let count = 0;

      engine.on(EVENT_NAMES.CALL_STARTED, () => {
        count++;
        if (count === 2) {
          expect(count).toBe(2);
          done();
        }
      });

      engine.emit(EVENT_NAMES.CALL_STARTED, {});
      engine.emit(EVENT_NAMES.CALL_STARTED, {});
    });
  });

  describe('once', () => {
    it('should listen only once', (done) => {
      let count = 0;

      engine.once(EVENT_NAMES.CALL_STARTED, () => {
        count++;
        expect(count).toBe(1);

        // Try emitting again
        engine.emit(EVENT_NAMES.CALL_STARTED, {});

        setTimeout(() => {
          expect(count).toBe(1);
          done();
        }, 50);
      });

      engine.emit(EVENT_NAMES.CALL_STARTED, {});
    });
  });

  describe('off', () => {
    it('should remove listener', (done) => {
      let count = 0;

      const listener = () => {
        count++;
      };

      engine.on(EVENT_NAMES.CALL_STARTED, listener);
      engine.emit(EVENT_NAMES.CALL_STARTED, {});

      engine.off(EVENT_NAMES.CALL_STARTED, listener);
      engine.emit(EVENT_NAMES.CALL_STARTED, {});

      setTimeout(() => {
        expect(count).toBe(1);
        done();
      }, 50);
    });
  });

  describe('getListenerCount', () => {
    it('should count listeners', () => {
      const listener1 = () => {};
      const listener2 = () => {};

      engine.on(EVENT_NAMES.CALL_STARTED, listener1);
      expect(engine.getListenerCount(EVENT_NAMES.CALL_STARTED)).toBe(1);

      engine.on(EVENT_NAMES.CALL_STARTED, listener2);
      expect(engine.getListenerCount(EVENT_NAMES.CALL_STARTED)).toBe(2);

      engine.off(EVENT_NAMES.CALL_STARTED, listener1);
      expect(engine.getListenerCount(EVENT_NAMES.CALL_STARTED)).toBe(1);
    });
  });

  describe('getAllListeners', () => {
    it('should return all listeners', () => {
      engine.on(EVENT_NAMES.CALL_STARTED, () => {});
      engine.on(EVENT_NAMES.CALL_STARTED, () => {});
      engine.on(EVENT_NAMES.CALL_ENDED, () => {});

      const listeners = engine.getAllListeners();
      expect(listeners[EVENT_NAMES.CALL_STARTED]).toBe(2);
      expect(listeners[EVENT_NAMES.CALL_ENDED]).toBe(1);
    });
  });

  describe('clear', () => {
    it('should remove all listeners', () => {
      engine.on(EVENT_NAMES.CALL_STARTED, () => {});
      engine.on(EVENT_NAMES.CALL_ENDED, () => {});

      engine.clear();

      expect(engine.getListenerCount(EVENT_NAMES.CALL_STARTED)).toBe(0);
      expect(engine.getListenerCount(EVENT_NAMES.CALL_ENDED)).toBe(0);
      expect(Object.keys(engine.getAllListeners()).length).toBe(0);
    });
  });
});
