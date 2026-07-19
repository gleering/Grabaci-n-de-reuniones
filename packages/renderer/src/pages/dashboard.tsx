import { useState, useEffect } from 'react';
import { useCallSession, useIPCListener } from '../hooks/useIPC';

export default function Dashboard() {
  const { startCall, stopCall, getAppStatus } = useCallSession();
  const [status, setStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string>('');

  useEffect(() => {
    loadStatus();
  }, []);

  // Listen for transcription updates
  useIPCListener('transcription:update', (data: any) => {
    if (data.text) {
      setTranscription((prev) => prev + ' ' + data.text);
    }
  });

  // Listen for AI insights
  useIPCListener('ai:insights:update', (data: any) => {
    console.log('AI Insights:', data);
  });

  const loadStatus = async () => {
    try {
      const appStatus = await getAppStatus();
      setStatus(appStatus);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleStartCall = async () => {
    setIsLoading(true);
    setError(null);
    setTranscription('');

    try {
      const call = await startCall('zoom', [
        { id: '1', name: 'Me', role: 'host' },
      ]);
      setStatus({ ...status, currentCallId: call.id, status: 'active' });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStopCall = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (status?.currentCallId) {
        const call = await stopCall(status.currentCallId);
        setStatus({ ...status, currentCallId: null, status: 'complete' });
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Sales Copilot Desktop</h1>

        {/* Status Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Status</h2>
          {error && <div className="bg-red-500 text-white p-3 rounded mb-4">{error}</div>}
          {status && (
            <div className="space-y-2 text-lg">
              <p>
                <span className="text-gray-400">Status:</span>{' '}
                <span className="font-semibold">{status.status || 'idle'}</span>
              </p>
              {status.currentCallId && (
                <p>
                  <span className="text-gray-400">Call ID:</span>{' '}
                  <span className="font-mono">{status.currentCallId}</span>
                </p>
              )}
              <p>
                <span className="text-gray-400">App Ready:</span>{' '}
                <span>{status.isReady ? '✓ Yes' : '✗ No'}</span>
              </p>
            </div>
          )}
        </div>

        {/* Controls Section */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4">Call Controls</h2>
          <div className="flex gap-4">
            <button
              onClick={handleStartCall}
              disabled={isLoading || status?.currentCallId}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-6 py-3 rounded font-semibold"
            >
              {isLoading ? 'Starting...' : 'Start Call'}
            </button>
            <button
              onClick={handleStopCall}
              disabled={isLoading || !status?.currentCallId}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-6 py-3 rounded font-semibold"
            >
              {isLoading ? 'Stopping...' : 'Stop Call'}
            </button>
          </div>
        </div>

        {/* Transcription Section */}
        {transcription && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">Transcription</h2>
            <div className="bg-gray-700 p-4 rounded text-gray-100 max-h-64 overflow-y-auto">
              {transcription || 'Waiting for audio...'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
