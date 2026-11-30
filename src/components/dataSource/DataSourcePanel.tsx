import { useApp } from "../../context/AppContext";
import { fetchAllSectors } from "../../engine/fetch";
import { activeScenarios, derivedConstants } from "../../utils/formatters";
import { clearAllCachedData, loadScenarioCaches, mergeSectorData, saveScenarioCaches } from "../../utils/localStorage";
import StaleYearWarning from "../results/StaleYearWarning";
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
	const { missing } = loadScenarioCaches(constants.aeoYear, scenarios, benchmarkYear);
	const hasCachedData = missing.length < scenarios.length;

	async function handleFetch() {
		dispatch({ type: "FETCH_START" });
		try {
			// smart fetch: only download scenarios not already cached
			const cached = loadScenarioCaches(constants.aeoYear, scenarios, benchmarkYear);
			let merged = cached.data ?? {};
			let timestamp = cached.timestamp ?? Date.now();
			if (cached.missing.length) {
				const raw = await fetchAllSectors(constants.aeoYear, cached.missing, benchmarkYear, (sector, current, total) =>
					dispatch({ type: "FETCH_PROGRESS", payload: { sector, current, total } }),
				);
				saveScenarioCaches(raw, cached.missing, constants.aeoYear, benchmarkYear);
				merged = mergeSectorData(merged, raw);
				timestamp = Date.now();
			}
			dispatch({ type: "SET_CACHE_INFO", payload: { timestamp, fromCache: !cached.missing.length } });
			dispatch({ type: "SET_APPLIED_SCENARIOS", payload: scenarios });
			dispatch({ type: "SET_FETCHED_YEAR", payload: constants.aeoYear });
			dispatch({ type: "FETCH_DONE", payload: merged });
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
	const buttonLabel =
		status === "fetching"
			? "Fetching..."
			: !missing.length
				? "Apply Scenarios (cached)"
				: hasCachedData
					? `Fetch ${missing.length} New Scenario${missing.length > 1 ? "s" : ""}`
					: "Fetch EIA Data";

	return (
		// <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm space-y-4">
		<div>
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
								{state.fetchedYear != null && ` (AEO ${state.fetchedYear})`}
							</p>
							<StaleYearWarning />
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
