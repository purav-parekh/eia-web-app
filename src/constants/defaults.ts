import type { AppConstants } from "../types";

export const DEFAULT_CONSTANTS: AppConstants = {
	aeoYear: 2026,
	scenarios: [""],
	doe: 0.03,
	st: 0.014,
	lt: 0.02,
	inf: 0.017,
	inflationRates: [0.02, 0.03, 0.04, 0.05],
};

export const WHOLE_YEARS: number[] = Array.from({ length: 30 }, (_, i) => i + 1);
export const FRAC_YEARS: number[] = [0.25, 0.5, 0.75];
export const ALL_YEARS: number[] = [...FRAC_YEARS, ...WHOLE_YEARS];
export const APC: number[] = Array.from({ length: 11 }, (_, i) => Math.round(((i - 5) / 100) * 10000) / 10000);

export const AEO_YEAR_OPTIONS = [2026, 2025, 2023, 2022, 2021, 2019, 2018, 2017, 2016, 2015, 2014];
