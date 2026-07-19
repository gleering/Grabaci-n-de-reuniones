import { AICoacService } from '../ai-coach.service';
import { createLogger } from '../../../lib/logger';

describe('AICoacService', () => {
  let service: AICoacService;
  const logger = createLogger('Test', 'debug');

  beforeEach(() => {
    service = new AICoacService(logger);
  });

  test('should initialize service', () => {
    expect(service).toBeDefined();
  });

  test('should analyze call context', async () => {
    const context = {
      transcript: 'Customer is very interested in the product',
      currentSalesStage: 'discovery' as any,
      duration: 300,
    };

    const insights = await service.analyze(context);
    expect(insights).toBeDefined();
    expect(insights.salesStage).toBeDefined();
    expect(Array.isArray(insights.suggestedQuestions)).toBe(true);
  });

  test('should detect sales stage from transcript', async () => {
    const context1 = {
      transcript: 'Customer said they are very interested',
      currentSalesStage: 'prospecting' as any,
      duration: 100,
    };

    const insights1 = await service.analyze(context1);
    expect(insights1.salesStage).toBe('discovery');
  });

  test('should detect objections in transcript', async () => {
    const context = {
      transcript: 'The price is too high, but the features look good',
      currentSalesStage: 'pitch' as any,
      duration: 100,
    };

    const insights = await service.analyze(context);
    expect(insights.detectdObjections.length).toBeGreaterThan(0);
  });

  test('should provide suggested questions', async () => {
    const context = {
      transcript: 'Customer is in discovery phase',
      currentSalesStage: 'discovery' as any,
      duration: 100,
    };

    const insights = await service.analyze(context);
    expect(insights.suggestedQuestions.length).toBeGreaterThan(0);
  });

  test('should emit analysis events', async () => {
    const events: any[] = [];
    service.on('ai:analysis:complete', (event) => {
      events.push(event);
    });

    const context = {
      transcript: 'Test transcript',
      currentSalesStage: 'prospecting' as any,
      duration: 100,
    };

    await service.analyze(context);

    expect(events.length).toBeGreaterThan(0);
  });
});
