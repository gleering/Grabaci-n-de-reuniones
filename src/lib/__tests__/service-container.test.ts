import { ServiceContainer } from '../service-container';

describe('ServiceContainer', () => {
  let container: ServiceContainer;

  beforeEach(() => {
    container = new ServiceContainer();
  });

  describe('register', () => {
    it('should register a service', () => {
      const factory = () => ({ name: 'test' });
      container.register('test', factory);
      expect(container.has('test')).toBe(true);
    });

    it('should throw error on duplicate registration', () => {
      container.register('test', () => ({}));
      expect(() => container.register('test', () => ({}))).toThrow();
    });

    it('should throw error if registering after initialization', async () => {
      container.register('test', () => ({}));
      await container.initialize();
      expect(() => container.register('another', () => ({}))).toThrow();
    });
  });

  describe('get', () => {
    it('should get registered service', () => {
      const obj = { name: 'test' };
      container.register('test', () => obj);
      const result = container.get('test');
      expect(result).toEqual(obj);
    });

    it('should return same instance on multiple calls (singleton)', () => {
      const obj = { name: 'test' };
      container.register('test', () => obj);
      const first = container.get('test');
      const second = container.get('test');
      expect(first).toBe(second);
    });

    it('should throw error for unknown service', () => {
      expect(() => container.get('unknown')).toThrow();
    });
  });

  describe('initialize', () => {
    it('should initialize container', async () => {
      container.register('test', () => ({}));
      await container.initialize();
      expect(container.has('test')).toBe(true);
    });
  });

  describe('close', () => {
    it('should call destroy on services that have it', async () => {
      const destroyMock = jest.fn();
      const service = {
        destroy: destroyMock,
      };

      container.register('test', () => service);
      await container.initialize();
      await container.close();

      expect(destroyMock).toHaveBeenCalled();
    });

    it('should clear singletons', async () => {
      container.register('test', () => ({}));
      await container.initialize();
      await container.close();

      // After close, re-registering should work
      container.register('test2', () => ({}));
      expect(container.has('test2')).toBe(true);
    });
  });
});
