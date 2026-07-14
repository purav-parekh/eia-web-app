import { useState } from 'react';
import ChartFilters from './ChartFilters';
import ChartPanel from './ChartPanel';
import DataTable from './DataTable';

const TABS = ['Charts', 'Data Table'] as const;

export default function ResultsTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Charts');

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      {/* Tab bar */}
      <div className="flex border-b border-gray-200">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-3 text-sm font-medium transition-colors
              ${tab === t
                ? 'border-b-2 border-blue-600 text-blue-700 bg-white'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === 'Charts' && (
          <div className="space-y-4">
            <ChartFilters />
            <ChartPanel />
          </div>
        )}
        {tab === 'Data Table' && <DataTable />}
      </div>
    </div>
  );
}
