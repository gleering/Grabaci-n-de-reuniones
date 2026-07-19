import {
  IAIProvider,
  AIInsights,
  SalesStage,
  ILogger,
  CallContext,
} from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';

export class AICoacService {
  private isAnalyzing = false;

  constructor(
    private provider: IAIProvider,
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {}

  async analyze(callContext: CallContext): Promise<AIInsights> {
    if (this.isAnalyzing) {
      throw new Error('Analysis already in progress');
    }

    try {
      this.isAnalyzing = true;

      this.logger.info('Starting AI analysis', {
        callId: callContext.callId,
        transcriptLength: callContext.transcript.length,
      });

      const insights = await this.provider.analyze(callContext);

      this.isAnalyzing = false;

      this.logger.info('AI analysis completed', {
        callId: callContext.callId,
        salesStage: insights.salesStage,
        suggestedQuestionsCount: insights.suggestedQuestions.length,
      });

      this.streamingEngine.emit(EVENT_NAMES.AI_ANALYSIS_COMPLETE, {
        callId: callContext.callId,
        insights,
      });

      return insights;
    } catch (error) {
      this.isAnalyzing = false;
      this.logger.error('AI analysis failed', error as Error, {
        callId: callContext.callId,
      });
      this.streamingEngine.emit(EVENT_NAMES.AI_ANALYSIS_ERROR, {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  async *streamAnalysis(transcript: string): AsyncGenerator<Partial<AIInsights>> {
    if (!this.provider) {
      throw new Error('AI provider not configured');
    }

    try {
      this.logger.debug('Starting streaming analysis');

      for await (const chunk of this.provider.streamAnalysis(transcript)) {
        yield chunk;

        if (chunk.salesStage) {
          this.streamingEngine.emit(EVENT_NAMES.AI_ANALYSIS_COMPLETE, {
            partialInsights: chunk,
          });
        }
      }

      this.logger.debug('Streaming analysis completed');
    } catch (error) {
      this.logger.error('Streaming analysis failed', error as Error);
      this.streamingEngine.emit(EVENT_NAMES.AI_ANALYSIS_ERROR, {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  detectSalesStage(transcript: string, context?: Record<string, any>): SalesStage {
    if (!transcript || transcript.length === 0) {
      return 'prospecting';
    }

    const lowerTranscript = transcript.toLowerCase();

    if (lowerTranscript.includes('interested') || lowerTranscript.includes('tell me more')) {
      return 'discovery';
    }
    if (lowerTranscript.includes('price') || lowerTranscript.includes('cost')) {
      return 'pitch';
    }
    if (lowerTranscript.includes('but') || lowerTranscript.includes('concern')) {
      return 'objection-handling';
    }
    if (lowerTranscript.includes('agree') || lowerTranscript.includes('sign')) {
      return 'closing';
    }

    return 'follow-up';
  }

  isAnalyzing(): boolean {
    return this.isAnalyzing;
  }

  validateConfig(): boolean {
    return this.provider !== null && this.provider !== undefined;
  }
}

export const createAICoacService = (
  provider: IAIProvider,
  streamingEngine: StreamingEngine,
  logger: ILogger,
): AICoacService => {
  return new AICoacService(provider, streamingEngine, logger);
};
