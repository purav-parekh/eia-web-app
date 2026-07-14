import { useApp } from '../../context/AppContext';

export default function StatusBar() {
  const { state } = useApp();
  const { status, pipelineResult } = state;

  if (status === 'idle' && !pipelineResult) {
    return (
      <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
        <strong>Get started:</strong> Choose a data source on the left, enter your EIA API key, then click "Fetch EIA Data" — or upload a previously generated file.
      </div>
    );
  }

  if (status === 'complete' && pipelineResult) {
    const rows = pipelineResult.energyIndicesRows.length;
    const years = pipelineResult.allYears.length;
    const apiYears = pipelineResult.apiYears.length;
    return (
      <div className="rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
        ✓ Pipeline complete · {rows} rows · {apiYears} API years + {years - apiYears} extrapolated years · Downloads ready
      </div>
    );
  }

  return null;
}
