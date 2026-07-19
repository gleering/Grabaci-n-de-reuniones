import { useState, useEffect } from 'react';
import { useCallSession, useIPCListener, useOverlay } from '../hooks/useIPC';
import BaseLayout from '../layouts/BaseLayout';

export default function Dashboard(): JSX.Element {
  const { startCall, stopCall, getAppStatus } = useCallSession();
  const { toggleOverlay } = useOverlay();
  const [status, setStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOverlayLoading, setIsOverlayLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<string>('');

  useEffect(() => {
    loadStatus();
  }, []);

  useIPCListener('transcription:update', (data: any) => {
    if (data.text) {
      setTranscription((prev) => prev + ' ' + data.text);
    }
  });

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

  const handleToggleOverlay = async () => {
    setIsOverlayLoading(true);
    try {
      await toggleOverlay();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsOverlayLoading(false);
    }
  };

  return (
    <BaseLayout title="Dashboard">
      <div className="space-y-8">
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-100 p-4 rounded-lg">
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Current Status</h3>
            <p className="text-3xl font-bold capitalize">{status?.status || 'idle'}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-400 mb-2">App Ready</h3>
            <p className="text-3xl font-bold">{status?.isReady ? '✓ Yes' : '✗ No'}</p>
          </div>
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Active Call</h3>
            <p className="text-lg font-mono text-blue-400">
              {status?.currentCallId || 'None'}
            </p>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h2 className="text-xl font-semibold mb-6">Call Controls</h2>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleStartCall}
              disabled={isLoading || status?.currentCallId}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              {isLoading ? 'Starting...' : '▶ Start Call'}
            </button>
            <button
              onClick={handleStopCall}
              disabled={isLoading || !status?.currentCallId}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              {isLoading ? 'Stopping...' : '⏹ Stop Call'}
            </button>
            <button
              onClick={handleToggleOverlay}
              disabled={isOverlayLoading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              {isOverlayLoading ? 'Loading...' : '🚀 Toggle Overlay'}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-3">💡 Tip: Press Ctrl+Shift+O to toggle the overlay window</p>
        </div>

        {transcription && (
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4">Live Transcription</h2>
            <div className="bg-gray-900 p-4 rounded border border-gray-700 max-h-64 overflow-y-auto">
              {transcription || 'Waiting for audio...'}
            </div>
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
