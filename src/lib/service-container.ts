import { ILogger } from '@sales-copilot/shared';

type ServiceFactory<T = any> = () => T | Promise<T>;
type ServiceResolver<T = any> = () => T | Promise<T>;

export class ServiceContainer {
  private services = new Map<string, { factory: ServiceFactory; instance?: any }>();
  private singletons = new Map<string, any>();
  private initialized = false;

  register<T>(name: string, factory: ServiceFactory<T>, options?: { singleton?: boolean }): void {
    if (this.initialized) {
      throw new Error(
        `Cannot register service "${name}" after container initialization. Register all services before initializing.`,
      );
    }

    if (this.services.has(name)) {
      throw new Error(`Service "${name}" is already registered`);
    }

    this.services.set(name, {
      factory,
      instance: undefined,
    });
  }

  get<T>(name: string): T {
    if (!this.services.has(name)) {
      throw new Error(`Service "${name}" is not registered`);
    }

    const service = this.services.get(name)!;

    // Return singleton if exists
    if (this.singletons.has(name)) {
      return this.singletons.get(name) as T;
    }

    // Create instance
    const instance = service.factory();

    // Store as singleton
    this.singletons.set(name, instance);

    return instance as T;
  }

  async initialize(): Promise<void> {
    this.initialized = true;

    // Eagerly instantiate all singletons
    for (const [name] of this.services) {
      this.get(name);
    }
  }

  async close(): Promise<void> {
    // Call destroy method on all services that have it
    for (const [, instance] of this.singletons) {
      if (instance && typeof instance.destroy === 'function') {
        await instance.destroy();
      }
    }

    this.singletons.clear();
    this.initialized = false;
  }

  has(name: string): boolean {
    return this.services.has(name);
  }

  async getAsync<T>(name: string): Promise<T> {
    if (!this.services.has(name)) {
      throw new Error(`Service "${name}" is not registered`);
    }

    const service = this.services.get(name)!;

    if (this.singletons.has(name)) {
      return this.singletons.get(name) as T;
    }

    const instance = await service.factory();
    this.singletons.set(name, instance);

    return instance as T;
  }
}

export const createContainer = (): ServiceContainer => new ServiceContainer();
