import { AEO_YEAR_OPTIONS } from "../../constants/defaults";
import { STATE_TO_DIVISION } from "../../constants/mappings";
import type { EncostType } from "../types";
import { encost_2024 } from "./encost2024";
import { encost_2025 } from "./encost2025";

/** Bundled EERC price datasets, keyed by data release year. Add a year = drop a file + one line. */
export const ENCOST_DATASETS: Record<number, EncostType> = {
	2024: encost_2024,
	2025: encost_2025,
};

export const DEFAULT_INFLATION: Record<number, number> = { 2024: 2.9, 2025: 2.3 };
export const FALLBACK_INFLATION = 2.3;

/** Same list as the main app, plus 2024 (EERC-only). */
export const EERC_RELEASE_YEARS = [...new Set([...AEO_YEAR_OPTIONS, 2024])].sort((a, b) => a - b);

export const CONTRACT_START_YEARS = [2025, 2026, 2027, 2028];
export const MIN_TERM = 10;
export const MAX_TERM = 25;

export const EERC_SECTORS = ["Commercial", "Industrial"];
export const EERC_STATES = Object.keys(STATE_TO_DIVISION)
	.filter((s) => s !== "United States")
	.sort();
