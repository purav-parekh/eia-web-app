import React, { createContext, useContext, useEffect, useReducer, useRef } from "react";
import { DEFAULT_CONSTANTS } from "../constants/defaults";
import type { AppConstants, CacheInfo, DataSourceMode, EIARecord, FetchProgress, PipelineResult } from "../types";
import { activeScenarios, derivedConstants } from "../utils/formatters";
import { loadScenarioCaches } from "../utils/localStorage";

export type AppStatus = "idle" | "fetching" | "processing" | "complete" | "error";

interface AppState {
	constants: AppConstants;
	dataSourceMode: DataSourceMode;
	status: AppStatus;
	fetchProgress: FetchProgress | null;
	error: string | null;
	rawSectorData: Record<string, EIARecord[]> | null;
	pipelineResult: PipelineResult | null;
	selectedChart: string;
	selectedSectors: string[];
	selectedStates: string[];
	selectedFuels: string[];
	cacheInfo: CacheInfo | null;
	/** scenarios whose data is loaded; drives tabs/graphs (not the checkboxes) */
	appliedScenarios: string[];
	fetchedYear: number | null;
}

type Action =
	| { type: "SET_FETCHED_YEAR"; payload: number | null }
	| { type: "SET_CONSTANTS"; payload: Partial<AppConstants> }
	| { type: "SET_MODE"; payload: DataSourceMode }
	| { type: "FETCH_START" }
	| { type: "FETCH_PROGRESS"; payload: FetchProgress }
	| { type: "FETCH_DONE"; payload: Record<string, EIARecord[]> }
	| { type: "FETCH_ERROR"; payload: string }
	| { type: "SET_RAW_DATA"; payload: Record<string, EIARecord[]> }
	| { type: "SET_RESULT"; payload: PipelineResult }
	| { type: "SET_STATUS"; payload: AppStatus }
	| { type: "SET_ERROR"; payload: string }
	| { type: "SET_CHART"; payload: string }
	| { type: "SET_SELECTED_SECTORS"; payload: string[] }
	| { type: "SET_SELECTED_STATES"; payload: string[] }
	| { type: "SET_SELECTED_FUELS"; payload: string[] }
	| { type: "SET_CACHE_INFO"; payload: CacheInfo | null }
	| { type: "SET_APPLIED_SCENARIOS"; payload: string[] }
	| { type: "RESET" };

const initialState: AppState = {
	constants: { ...DEFAULT_CONSTANTS },
	dataSourceMode: "api",
	status: "idle",
	fetchProgress: null,
	error: null,
	rawSectorData: null,
	pipelineResult: null,
	selectedChart: "Energy Prices (Original)",
	selectedSectors: ["Residential"],
	selectedStates: ["United States"],
	selectedFuels: ["Electricity"],
	cacheInfo: null,
	appliedScenarios: [],
	fetchedYear: null,
};

function reducer(state: AppState, action: Action): AppState {
	switch (action.type) {
		case "SET_FETCHED_YEAR":
			return { ...state, fetchedYear: action.payload };
		case "SET_CONSTANTS":
			return { ...state, constants: { ...state.constants, ...action.payload } };
		case "SET_MODE":
			return { ...state, dataSourceMode: action.payload };
		case "FETCH_START":
			return { ...state, status: "fetching", fetchProgress: null, error: null, cacheInfo: null };
		case "FETCH_PROGRESS":
			return { ...state, fetchProgress: action.payload };
		case "FETCH_DONE":
			return { ...state, rawSectorData: action.payload };
		case "FETCH_ERROR":
			return { ...state, status: "error", error: action.payload };
		case "SET_RAW_DATA":
			return { ...state, rawSectorData: action.payload };
		case "SET_RESULT":
			return { ...state, pipelineResult: action.payload, status: "complete", fetchProgress: null };
		case "SET_STATUS":
			return { ...state, status: action.payload };
		case "SET_ERROR":
			return { ...state, status: "error", error: action.payload };
		case "SET_CHART":
			return { ...state, selectedChart: action.payload };
		case "SET_SELECTED_SECTORS":
			return { ...state, selectedSectors: action.payload };
		case "SET_SELECTED_STATES":
			return { ...state, selectedStates: action.payload };
		case "SET_SELECTED_FUELS":
			return { ...state, selectedFuels: action.payload };
		case "SET_CACHE_INFO":
			return { ...state, cacheInfo: action.payload };
		case "SET_APPLIED_SCENARIOS":
			return { ...state, appliedScenarios: action.payload };
		case "RESET":
			return {
				...state,
				status: "idle",
				rawSectorData: null,
				pipelineResult: null,
				error: null,
				fetchProgress: null,
				cacheInfo: null,
				appliedScenarios: [],
				fetchedYear: null,
			};
		default:
			return state;
	}
}

interface AppContextValue {
	state: AppState;
	dispatch: React.Dispatch<Action>;
}

function withApplied(c: AppConstants, applied: string[], fetchedYear: number | null): AppConstants {
	const withYear = fetchedYear != null ? { ...c, aeoYear: fetchedYear } : c;
	return applied.length ? { ...withYear, scenarios: applied } : withYear;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
	const [state, dispatch] = useReducer(reducer, initialState);

	// Auto-load from per-scenario cache on mount
	useEffect(() => {
		const { aeoYear } = initialState.constants;
		const { benchmarkYear } = derivedConstants(aeoYear);
		const scenarios = activeScenarios(aeoYear, initialState.constants.scenarios);
		const { data, timestamp, missing } = loadScenarioCaches(aeoYear, scenarios, benchmarkYear);
		if (data && !missing.length) {
			dispatch({ type: "SET_CACHE_INFO", payload: { timestamp: timestamp!, fromCache: true } });
			dispatch({ type: "SET_APPLIED_SCENARIOS", payload: scenarios });
			dispatch({ type: "SET_FETCHED_YEAR", payload: aeoYear });
			dispatch({ type: "FETCH_DONE", payload: data });
		}
	}, []);

	// Run pipeline when rawSectorData changes
	const constantsRef = useRef(state.constants);
	const appliedRef = useRef(state.appliedScenarios);
	const fetchedYearRef = useRef(state.fetchedYear);
	useEffect(() => {
		constantsRef.current = state.constants;
		appliedRef.current = state.appliedScenarios;
		fetchedYearRef.current = state.fetchedYear;
	});

	useEffect(() => {
		if (!state.rawSectorData) return;
		dispatch({ type: "SET_STATUS", payload: "processing" });
		// Defer to next tick to let UI update
		const timer = setTimeout(async () => {
			try {
				const { runPipeline } = await import("../engine/pipeline");
				const result = runPipeline(
					state.rawSectorData!,
					withApplied(constantsRef.current, appliedRef.current, fetchedYearRef.current),
				);
				dispatch({ type: "SET_RESULT", payload: result });

				// Auto-set default filters from result
				const sectors = [...new Set(result.energyIndicesRows.map((r) => String(r[4])))].sort();
				const fuels = [...new Set(result.energyIndicesRows.map((r) => String(r[5])))].sort();
				if (!state.selectedSectors.length) dispatch({ type: "SET_SELECTED_SECTORS", payload: sectors.slice(0, 1) });
				if (!state.selectedStates.length) dispatch({ type: "SET_SELECTED_STATES", payload: ["United States"] });
				if (!state.selectedFuels.length)
					dispatch({ type: "SET_SELECTED_FUELS", payload: fuels.filter((f) => f === "Electricity").slice(0, 1) });
			} catch (err) {
				dispatch({ type: "SET_ERROR", payload: String(err) });
			}
		}, 50);
		return () => clearTimeout(timer);
	}, [state.rawSectorData]);

	// Re-run pipeline when constants change (if data already loaded)
	useEffect(() => {
		if (!state.rawSectorData || state.status === "fetching") return;
		dispatch({ type: "SET_STATUS", payload: "processing" });
		const timer = setTimeout(async () => {
			try {
				const { runPipeline } = await import("../engine/pipeline");
				const result = runPipeline(
					state.rawSectorData!,
					withApplied(state.constants, appliedRef.current, fetchedYearRef.current),
				);
				dispatch({ type: "SET_RESULT", payload: result });
			} catch (err) {
				dispatch({ type: "SET_ERROR", payload: String(err) });
			}
		}, 100);
		return () => clearTimeout(timer);
	}, [state.constants]);

	return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
	const ctx = useContext(AppContext);
	if (!ctx) throw new Error("useApp must be inside AppProvider");
	return ctx;
}
