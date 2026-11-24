import { useApp } from "../../context/AppContext";
import { fetchAllSectors } from "../../engine/fetch";
import { activeScenarios, derivedConstants } from "../../utils/formatters";
import { clearAllCachedData, getCacheKey, loadCachedData, saveCachedData } from "../../utils/localStorage";
import FetchProgress from "./FetchProgress";
import FileUpload from "./FileUpload";

function formatCacheDate(timestamp: number): string {
	return new Date(timestamp).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function DataSourcePanel() {
	const { state, dispatch } = useApp();
	const { dataSourceMode, constants, status, cacheInfo } = state;

	const { benchmarkYear } = derivedConstants(constants.aeoYear);
	const scenarios = activeScenarios(constants.aeoYear, constants.scenarios);
	const scenario = scenarios.join("+");
	const cacheKey = getCacheKey(constants.aeoYear, scenario, benchmarkYear);
	const cachedEntry = loadCachedData(cacheKey);
	const hasCachedData = cachedEntry !== null;

	async function handleFetch() {
		dispatch({ type: "FETCH_START" });
		try {
			const raw = await fetchAllSectors(constants.aeoYear, scenarios, benchmarkYear, (sector, current, total) =>
				dispatch({ type: "FETCH_PROGRESS", payload: { sector, current, total } }),
			);
			saveCachedData(cacheKey, raw, constants.aeoYear, scenario, benchmarkYear);
			dispatch({ type: "SET_CACHE_INFO", payload: { timestamp: Date.now(), fromCache: false } });
			dispatch({ type: "FETCH_DONE", payload: raw });
		} catch (err) {
			dispatch({ type: "FETCH_ERROR", payload: String(err) });
		}
	}

	function handleClearCache() {
		clearAllCachedData();
		dispatch({ type: "SET_CACHE_INFO", payload: null });
		dispatch({ type: "RESET" });
	}

	const isBusy = status === "fetching" || status === "processing";
	const buttonLabel = status === "fetching" ? "Fetching..." : hasCachedData ? "Refresh EIA Data" : "Fetch EIA Data";

	return (
		// <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm space-y-4">
		<div>
			{/* <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Data Source</h2> */}

			{/* Mode toggle */}
			{/* <div className="flex rounded overflow-hidden border border-gray-300 text-sm">
				{MODES.map((m) => (
					<button
						key={m.value}
						onClick={() => dispatch({ type: "SET_MODE", payload: m.value })}
						className={`flex-1 py-2 px-3 transition-colors font-medium
              ${dataSourceMode === m.value ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}
					>
						{m.label}
					</button>
				))}
			</div> */}

			{dataSourceMode === "api" && (
				<div className="space-y-3">
					{/* <ApiKeyInput /> */}
					<button
						onClick={handleFetch}
						disabled={isBusy}
						className="w-full rounded bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
					>
						{buttonLabel}
					</button>

					{cacheInfo && (
						<div className="text-xs text-gray-500 space-y-1">
							<p>
								{cacheInfo.fromCache ? "Loaded from cache" : "Fetched from API"} &mdash;{" "}
								{formatCacheDate(cacheInfo.timestamp)}
							</p>
							<button onClick={handleClearCache} className="text-red-500 hover:text-red-700 underline">
								Clear cached data
							</button>
						</div>
					)}
				</div>
			)}

			{(dataSourceMode === "upload-json" || dataSourceMode === "upload-excel") && <FileUpload />}

			<FetchProgress />
		</div>
	);
}
