import { useApp } from "../../context/AppContext";
import { fetchAllSectors } from "../../engine/fetch";
import type { DataSourceMode } from "../../types";
import { derivedConstants } from "../../utils/formatters";
import ApiKeyInput from "./ApiKeyInput";
import FetchProgress from "./FetchProgress";
import FileUpload from "./FileUpload";

const MODES: { value: DataSourceMode; label: string }[] = [
	{ value: "api", label: "Fetch from API" },
	{ value: "upload-json", label: "Upload JSON" },
	{ value: "upload-excel", label: "Upload Excel" },
];

export default function DataSourcePanel() {
	const { state, dispatch } = useApp();
	const { dataSourceMode, constants, status } = state;

	async function handleFetch() {
		// if (!constants.apiKey.trim()) {
		//   dispatch({ type: 'SET_ERROR', payload: 'API key is required.' });
		//   return;
		// }
		const { scenario, benchmarkYear } = derivedConstants(constants.aeoYear);
		dispatch({ type: "FETCH_START" });
		try {
			const raw = await fetchAllSectors(
				constants.aeoYear,
				scenario,
				benchmarkYear,
				constants.apiKey,
				(sector, current, total) => dispatch({ type: "FETCH_PROGRESS", payload: { sector, current, total } }),
			);
			dispatch({ type: "FETCH_DONE", payload: raw });
		} catch (err) {
			dispatch({ type: "FETCH_ERROR", payload: String(err) });
		}
	}

	const isBusy = status === "fetching" || status === "processing";

	return (
		<div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm space-y-4">
			<h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Data Source</h2>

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
						{status === "fetching" ? "Fetching..." : "Fetch EIA Data"}
					</button>
				</div>
			)}

			{(dataSourceMode === "upload-json" || dataSourceMode === "upload-excel") && <FileUpload />}

			<FetchProgress />
		</div>
	);
}
