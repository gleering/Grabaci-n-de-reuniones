import { useState, useEffect } from 'react';
import { useCallHistory } from '../hooks/useIPC';
import BaseLayout from '../layouts/BaseLayout';

interface CallRecord {
  id: string;
  platform: string;
  started_at: string;
  ended_at?: string;
  duration?: number;
  status: string;
}

export default function History(): JSX.Element {
  const { getHistory, deleteCall } = useCallHistory();
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const history = await getHistory(50);
      setCalls(history);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (callId: string) => {
    try {
      await deleteCall(callId);
      setCalls((prev) => prev.filter((c) => c.id !== callId));
      setDeleteConfirm(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '-';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <BaseLayout title="Call History">
      <div className="space-y-6">
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-100 p-4 rounded-lg">
            <p className="font-semibold">Error</p>
            <p>{error}</p>
          </div>
        )}

        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Recent Calls</h2>
          <button
            onClick={loadHistory}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {isLoading ? 'Loading...' : '🔄 Refresh'}
          </button>
        </div>

        {isLoading ? (
          <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 text-center">
            <p className="text-gray-400">Loading call history...</p>
          </div>
        ) : calls.length === 0 ? (
          <div className="bg-gray-800 rounded-lg p-8 border border-gray-700 text-center">
            <p className="text-gray-400">No calls recorded yet</p>
          </div>
        ) : (
          <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900 border-b border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Platform</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Start Time</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Duration</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {calls.map((call, index) => (
                    <tr
                      key={call.id}
                      className={`border-t border-gray-700 ${index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'}`}
                    >
                      <td className="px-6 py-4 text-sm">
                        <span className="capitalize font-medium">{call.platform}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatDate(call.started_at)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatDuration(call.duration)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            call.status === 'complete'
                              ? 'bg-green-900 text-green-200'
                              : call.status === 'active'
                              ? 'bg-blue-900 text-blue-200'
                              : 'bg-gray-700 text-gray-300'
                          }`}
                        >
                          {call.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {deleteConfirm === call.id ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleDelete(call.id)}
                              className="text-red-400 hover:text-red-300 text-xs font-medium"
                            >
                              Confirm
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="text-gray-400 hover:text-gray-300 text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(call.id)}
                            className="text-gray-400 hover:text-red-400 text-xs font-medium transition-colors"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
