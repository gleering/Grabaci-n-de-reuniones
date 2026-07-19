import { useState, useEffect } from 'react';
import { useCallSession, useIPCListener } from '../hooks/useIPC';

interface AIInsight {
  id: string;
  type: 'suggestion' | 'objection' | 'sales-stage' | 'action-item';
  message: string;
  confidence?: number;
  timestamp: Date;
}

export default function Overlay(): JSX.Element {
  const { getAppStatus } = useCallSession();
  const [isMinimized, setIsMinimized] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [status, setStatus] = useState<any>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [transcriptPreview, setTranscriptPreview] = useState<string>('');

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  useIPCListener('ai:insights:update', (data: any) => {
    const insight: AIInsight = {
      id: `${Date.now()}`,
      type: data.type || 'suggestion',
      message: data.message || data.text,
      confidence: data.confidence,
      timestamp: new Date(),
    };
    setInsights((prev) => [insight, ...prev.slice(0, 9)]);
  });

  useIPCListener('transcription:update', (data: any) => {
    if (data.text) {
      setTranscriptPreview(data.text.substring(0, 100) + '...');
    }
  });

  const loadStatus = async () => {
    try {
      const appStatus = await getAppStatus();
      setStatus(appStatus);
    } catch (err) {
      console.error('Failed to load status:', err);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'suggestion':
        return '💡';
      case 'objection':
        return '⚠️';
      case 'sales-stage':
        return '📊';
      case 'action-item':
        return '✓';
      default:
        return '📝';
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'suggestion':
        return 'border-blue-500 bg-blue-900/20';
      case 'objection':
        return 'border-yellow-500 bg-yellow-900/20';
      case 'sales-stage':
        return 'border-purple-500 bg-purple-900/20';
      case 'action-item':
        return 'border-green-500 bg-green-900/20';
      default:
        return 'border-gray-500 bg-gray-900/20';
    }
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 w-16 h-16 bg-blue-600 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer flex items-center justify-center text-2xl font-bold"
        onClick={() => setIsMinimized(false)}
      >
        SC
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-4 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-700">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="text-2xl">🚀</span>
            Sales Copilot
          </h1>
          <p className="text-xs text-gray-400">Real-time AI Assistant</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPinned(!isPinned)}
            className={`p-2 rounded hover:bg-gray-700 transition-colors ${isPinned ? 'bg-blue-600' : ''}`}
            title={isPinned ? 'Unpin' : 'Pin'}
          >
            📌
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="p-2 rounded hover:bg-gray-700 transition-colors"
            title="Minimize"
          >
            −
          </button>
          <button
            className="p-2 rounded hover:bg-red-700 transition-colors"
            title="Close"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Status Indicator */}
      {status && (
        <div className="mb-4 p-3 bg-gray-800 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  status.status === 'active'
                    ? 'bg-green-500 animate-pulse'
                    : 'bg-gray-500'
                }`}
              />
              <span className="text-sm capitalize font-medium">{status.status || 'idle'}</span>
            </div>
            {transcriptPreview && (
              <span className="text-xs text-gray-400 truncate max-w-xs">
                {transcriptPreview}
              </span>
            )}
          </div>
        </div>
      )}

      {/* AI Insights */}
      <div className="flex-1 overflow-y-auto space-y-2">
        {insights.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-gray-400">
              <p className="text-2xl mb-2">🤖</p>
              <p className="text-sm">Waiting for AI insights...</p>
              <p className="text-xs mt-2">Start a call to see recommendations</p>
            </div>
          </div>
        ) : (
          insights.map((insight) => (
            <div
              key={insight.id}
              className={`p-3 rounded-lg border-l-4 ${getInsightColor(insight.type)} bg-gray-800/50 backdrop-blur-sm`}
            >
              <div className="flex items-start gap-2">
                <span className="text-lg flex-shrink-0">{getInsightIcon(insight.type)}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{insight.message}</p>
                  {insight.confidence !== undefined && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-blue-500 h-1.5 rounded-full"
                          style={{ width: `${insight.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-400">
                        {Math.round(insight.confidence * 100)}%
                      </span>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {insight.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-500 text-center">
        <p>AI-powered insights during your sales calls</p>
      </div>
    </div>
  );
}
