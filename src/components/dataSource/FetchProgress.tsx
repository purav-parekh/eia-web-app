import { useApp } from '../../context/AppContext';

export default function FetchProgress() {
  const { state } = useApp();
  const { status, fetchProgress, error } = state;

  if (status === 'error' && error) {
    return (
      <div className="rounded bg-red-50 border border-red-200 p-3 text-sm text-red-700">
        <strong>Error:</strong> {error}
      </div>
    );
  }

  if (status === 'fetching') {
    const p = fetchProgress;
    const pct = p ? Math.round((p.current / p.total) * 100) : 0;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>{p ? `Fetching ${p.sector}... (${p.current}/${p.total})` : 'Starting...'}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-2 w-full rounded bg-gray-200">
          <div
            className="h-2 rounded bg-blue-600 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400">3s delay between sector requests (EIA rate limit)</p>
      </div>
    );
  }

  if (status === 'processing') {
    return (
      <div className="text-sm text-blue-600 animate-pulse">Computing pipeline...</div>
    );
  }

  return null;
}
