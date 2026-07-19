import { Call, AIInsights, ILogger } from '@sales-copilot/shared';
import { StreamingEngine } from '../streaming/streaming-engine';
import { EVENT_NAMES } from '@sales-copilot/shared';

export interface CallSummary {
  callId: string;
  executiveSummary: string;
  keyTakeaways: string[];
  actionItems: string[];
  nextSteps: string[];
  detectedObjections: string[];
  suggestedQuestions: string[];
  salesStage: string;
  confidence: number;
  generatedAt: Date;
}

export class SummaryEngine {
  constructor(
    private streamingEngine: StreamingEngine,
    private logger: ILogger,
  ) {}

  async generate(call: Call, transcript: string, insights?: AIInsights): Promise<CallSummary> {
    try {
      this.logger.info('Generating call summary', { callId: call.id });

      // For MVP, generate mock summary
      const summary: CallSummary = {
        callId: call.id,
        executiveSummary: this.generateExecutiveSummary(transcript),
        keyTakeaways: this.extractKeyTakeaways(transcript),
        actionItems: this.extractActionItems(transcript),
        nextSteps: this.suggestNextSteps(transcript, insights),
        detectedObjections: insights?.detectedObjections || [],
        suggestedQuestions: insights?.suggestedQuestions || [],
        salesStage: insights?.salesStage || 'follow-up',
        confidence: insights?.confidence || 0.7,
        generatedAt: new Date(),
      };

      this.logger.info('Summary generated', {
        callId: call.id,
        actionItemsCount: summary.actionItems.length,
      });

      this.streamingEngine.emit(EVENT_NAMES.SUMMARY_GENERATED, {
        callId: call.id,
        summary,
      });

      return summary;
    } catch (error) {
      this.logger.error('Failed to generate summary', error as Error, {
        callId: call.id,
      });
      this.streamingEngine.emit(EVENT_NAMES.SUMMARY_ERROR, {
        callId: call.id,
        error: (error as Error).message,
      });
      throw error;
    }
  }

  private generateExecutiveSummary(transcript: string): string {
    const words = transcript.split(/\s+/).slice(0, 50).join(' ');
    return `${words}...`;
  }

  private extractKeyTakeaways(transcript: string): string[] {
    const takeaways: string[] = [];

    if (transcript.includes('interested')) {
      takeaways.push('Prospect expressed interest in the product');
    }
    if (transcript.includes('budget') || transcript.includes('price')) {
      takeaways.push('Pricing discussion was initiated');
    }
    if (transcript.includes('timeline') || transcript.includes('when')) {
      takeaways.push('Implementation timeline was discussed');
    }

    if (takeaways.length === 0) {
      takeaways.push('Initial discovery call');
    }

    return takeaways;
  }

  private extractActionItems(transcript: string): string[] {
    const items: string[] = [];

    if (transcript.includes('email') || transcript.includes('send')) {
      items.push('Send follow-up email with proposal');
    }
    if (transcript.includes('meeting') || transcript.includes('schedule')) {
      items.push('Schedule follow-up meeting');
    }
    if (transcript.includes('demo') || transcript.includes('show')) {
      items.push('Prepare product demonstration');
    }

    if (items.length === 0) {
      items.push('Follow up with prospect');
    }

    return items;
  }

  private suggestNextSteps(transcript: string, insights?: AIInsights): string[] {
    const steps: string[] = [];

    if (insights?.nextSteps && insights.nextSteps.length > 0) {
      return insights.nextSteps;
    }

    const stage = insights?.salesStage || 'follow-up';

    if (stage === 'prospecting') {
      steps.push('Qualify the lead');
      steps.push('Understand pain points');
    } else if (stage === 'discovery') {
      steps.push('Schedule product demo');
      steps.push('Prepare proposal');
    } else if (stage === 'pitch') {
      steps.push('Address pricing concerns');
      steps.push('Prepare contract');
    } else if (stage === 'objection-handling') {
      steps.push('Schedule follow-up call');
      steps.push('Provide case studies');
    } else if (stage === 'closing') {
      steps.push('Send contract for signature');
      steps.push('Set up onboarding');
    } else {
      steps.push('Nurture relationship');
      steps.push('Check in after 2 weeks');
    }

    return steps;
  }
}

export const createSummaryEngine = (
  streamingEngine: StreamingEngine,
  logger: ILogger,
): SummaryEngine => {
  return new SummaryEngine(streamingEngine, logger);
};
