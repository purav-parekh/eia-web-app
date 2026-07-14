import { useApp } from '../../context/AppContext';


function MultiSelect({
  label, options, selected, onChange,
}: {
  label: string; options: string[]; selected: string[]; onChange: (v: string[]) => void;
}) {
  function toggle(val: string) {
    onChange(selected.includes(val) ? selected.filter(s => s !== val) : [...selected, val]);
  }

  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <div className="border border-gray-300 rounded max-h-40 overflow-y-auto">
        {options.map(opt => (
          <label
            key={opt}
            className={`flex items-center gap-2 px-3 py-1.5 cursor-pointer text-sm hover:bg-gray-50
              ${selected.includes(opt) ? 'bg-blue-50 text-blue-800 font-medium' : 'text-gray-700'}`}
          >
            <input
              type="checkbox"
              checked={selected.includes(opt)}
              onChange={() => toggle(opt)}
              className="rounded border-gray-300 text-blue-600"
            />
            {opt}
          </label>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-0.5">{selected.length} selected</p>
    </div>
  );
}

export default function ChartFilters() {
  const { state, dispatch } = useApp();
  const { pipelineResult, selectedChart, selectedSectors, selectedDivisions, selectedFuels } = state;

  if (!pipelineResult) return null;

  const allRows  = pipelineResult.energyIndicesRows;
  const sectors  = [...new Set(allRows.map(r => String(r[4])))].sort();
  const divisions = [...new Set(allRows.map(r => String(r[3])))].sort();
  const fuels    = [...new Set(allRows.map(r => String(r[5])))].sort();

  // Nominal chart types based on active inflation rates
  const nominalTypes = state.constants.inflationRates.map(r => `Nominal Indices (${r * 100}%)`);
  const chartTypes   = [
    'Energy Prices (Original)', 'Energy Price Indices', 'Escalation Rates', 'UPV DOE', 'UPV OMB',
    ...nominalTypes,
  ];

  return (
    <div className="flex flex-wrap gap-4">
      <div className="min-w-48">
        <label className="block text-xs font-medium text-gray-600 mb-1">Chart Type</label>
        <select
          value={selectedChart}
          onChange={e => dispatch({ type: 'SET_CHART', payload: e.target.value })}
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {chartTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <MultiSelect
        label="Sector"
        options={sectors}
        selected={selectedSectors}
        onChange={v => dispatch({ type: 'SET_SELECTED_SECTORS', payload: v })}
      />
      <MultiSelect
        label="Division"
        options={divisions}
        selected={selectedDivisions}
        onChange={v => dispatch({ type: 'SET_SELECTED_DIVISIONS', payload: v })}
      />
      <MultiSelect
        label="Fuel"
        options={fuels}
        selected={selectedFuels}
        onChange={v => dispatch({ type: 'SET_SELECTED_FUELS', payload: v })}
      />
    </div>
  );
}
