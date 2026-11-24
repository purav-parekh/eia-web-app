import { useApp } from '../../context/AppContext';
import { downloadWorkbook } from '../../engine/excelIO';
import { formatEncostTs } from '../../engine/encost';
import { activeScenarios, derivedConstants } from '../../utils/formatters';

export default function DownloadPanel() {
  const { state } = useApp();
  const { pipelineResult, constants } = state;

  function downloadExcel() {
    if (!pipelineResult) return;
    downloadWorkbook(pipelineResult, constants);
  }

  function downloadEncost() {
    if (!pipelineResult) return;
    const ts = formatEncostTs(pipelineResult.encostData, constants.aeoYear);
    const blob = new Blob([ts], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `Encost_${constants.aeoYear}.ts`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadRawJson() {
    if (!state.rawSectorData) return;
    const blob = new Blob([JSON.stringify(state.rawSectorData, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    const { nistYear } = derivedConstants(constants.aeoYear);
    const scenario = activeScenarios(constants.aeoYear, constants.scenarios).join('+');
    a.href     = url;
    a.download = `EIA_Raw_${nistYear}_${scenario}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const disabled = !pipelineResult;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm space-y-3">
      <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Downloads</h2>

      <button
        onClick={downloadExcel}
        disabled={disabled}
        className="w-full flex items-center gap-3 rounded border border-gray-200 px-4 py-2.5 text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <span className="text-lg">📊</span>
        <div className="text-left">
          <div className="font-medium text-gray-800">Excel Workbook (.xlsx)</div>
          <div className="text-xs text-gray-500">9-sheet output matching notebook format</div>
        </div>
      </button>

      <button
        onClick={downloadEncost}
        disabled={disabled}
        className="w-full flex items-center gap-3 rounded border border-gray-200 px-4 py-2.5 text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        <span className="text-lg">📝</span>
        <div className="text-left">
          <div className="font-medium text-gray-800">Encost TypeScript (.ts)</div>
          <div className="text-xs text-gray-500">Residential/Commercial/Industrial energy costs</div>
        </div>
      </button>

      {state.rawSectorData && (
        <button
          onClick={downloadRawJson}
          className="w-full flex items-center gap-3 rounded border border-gray-200 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors"
        >
          <span className="text-lg">💾</span>
          <div className="text-left">
            <div className="font-medium text-gray-800">Raw EIA JSON</div>
            <div className="text-xs text-gray-500">Save fetched data to re-upload later</div>
          </div>
        </button>
      )}
    </div>
  );
}
