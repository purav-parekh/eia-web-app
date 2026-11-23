import { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { SERIES, FUEL_MAP, STATE_TO_DIVISION } from '../../constants/mappings';

// Derive available fuel display names per sector from SERIES + FUEL_MAP
const SECTOR_FUELS: Record<string, Set<string>> = {};
for (const [sector, seriesList] of Object.entries(SERIES)) {
  SECTOR_FUELS[sector] = new Set();
  for (const s of seriesList) {
    const code = s.split('_').at(-1)!;
    const name = FUEL_MAP[code];
    if (name) SECTOR_FUELS[sector].add(name);
  }
}

function getAvailableFuels(selectedSectors: string[]): Set<string> {
  const result = new Set<string>();
  for (const sector of selectedSectors) {
    SECTOR_FUELS[sector]?.forEach(f => result.add(f));
  }
  return result;
}

function MultiSelect({
  label, options, selected, onChange, disabledOptions,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (v: string[]) => void;
  disabledOptions?: Set<string>;
}) {
  function toggle(val: string) {
    if (disabledOptions?.has(val)) return;
    onChange(selected.includes(val) ? selected.filter(s => s !== val) : [...selected, val]);
  }

  const enabledOptions = options.filter(o => !(disabledOptions?.has(o) ?? false));
  const allEnabled = enabledOptions.length > 0 && enabledOptions.every(o => selected.includes(o));

  function toggleAll() {
    if (allEnabled) {
      onChange(selected.filter(s => disabledOptions?.has(s) ?? false));
    } else {
      onChange([...new Set([...selected, ...enabledOptions])]);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="block text-xs font-medium text-gray-600">{label}</label>
        <button type="button" onClick={toggleAll} className="text-xs text-blue-600 hover:text-blue-800">
          {allEnabled ? 'Deselect All' : 'Select All'}
        </button>
      </div>
      <div className="border border-gray-300 rounded max-h-40 overflow-y-auto">
        {options.map(opt => {
          const isDisabled = disabledOptions?.has(opt) ?? false;
          return (
            <label
              key={opt}
              className={`flex items-center gap-2 px-3 py-1.5 text-sm
                ${isDisabled
                  ? 'opacity-35 cursor-not-allowed text-gray-400'
                  : 'cursor-pointer hover:bg-gray-50 ' + (selected.includes(opt) ? 'bg-blue-50 text-blue-800 font-medium' : 'text-gray-700')
                }`}
            >
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt)}
                disabled={isDisabled}
                className="rounded border-gray-300 text-blue-600"
              />
              {opt}
            </label>
          );
        })}
      </div>
      <p className="text-xs text-gray-400 mt-0.5">{selected.length}/{options.length} selected</p>
    </div>
  );
}

export default function ChartFilters() {
  const { state, dispatch } = useApp();
  const { pipelineResult, selectedChart, selectedSectors, selectedStates, selectedFuels } = state;

  // Auto-deselect fuels that are no longer available when sectors change.
  // Must run before the early return below (rules of hooks).
  useEffect(() => {
    if (!pipelineResult) return;
    const available = getAvailableFuels(selectedSectors);
    const dataFuels = new Set(pipelineResult.energyIndicesRows.map(r => String(r[5])));
    const valid = selectedFuels.filter(f => !dataFuels.has(f) || available.has(f));
    if (valid.length !== selectedFuels.length) {
      dispatch({ type: 'SET_SELECTED_FUELS', payload: valid });
    }
  }, [pipelineResult, selectedSectors, selectedFuels, dispatch]);

  if (!pipelineResult) return null;

  const allRows  = pipelineResult.energyIndicesRows;
  const sectors  = [...new Set(allRows.map(r => String(r[4])))].sort();
  const fuels    = [...new Set(allRows.map(r => String(r[5])))].sort();

  // Build state list: only states whose division is present in data
  const dataDivisions = new Set(allRows.map(r => String(r[3])));
  const states = Object.keys(STATE_TO_DIVISION).filter(s => dataDivisions.has(STATE_TO_DIVISION[s])).sort(
    (a, b) => a === 'United States' ? -1 : b === 'United States' ? 1 : a.localeCompare(b)
  );

  const availableFuels = getAvailableFuels(selectedSectors);
  const disabledFuels = new Set(fuels.filter(f => !availableFuels.has(f)));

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
        label="State"
        options={states}
        selected={selectedStates}
        onChange={v => dispatch({ type: 'SET_SELECTED_STATES', payload: v })}
      />
      <MultiSelect
        label="Fuel"
        options={fuels}
        selected={selectedFuels}
        onChange={v => dispatch({ type: 'SET_SELECTED_FUELS', payload: v })}
        disabledOptions={disabledFuels}
      />
    </div>
  );
}
