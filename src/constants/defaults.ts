import type { AppConstants } from "../types";

export const DEFAULT_CONSTANTS: AppConstants = {
	aeoYear: 2026,
	scenarios: [""],
	doe: 0.03,
	st: 0.018,
	lt: 0.023,
	inf: 0.017,
	inflationRates: [0.02, 0.03, 0.04, 0.05],
};

export const WHOLE_YEARS: number[] = Array.from({ length: 30 }, (_, i) => i + 1);
export const FRAC_YEARS: number[] = [0.25, 0.5, 0.75];
export const ALL_YEARS: number[] = [...FRAC_YEARS, ...WHOLE_YEARS];
export const APC: number[] = Array.from({ length: 11 }, (_, i) => Math.round(((i - 5) / 100) * 10000) / 10000);

export const AEO_YEAR_OPTIONS = [2026, 2025, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014];

export const RATES = {
	"2026": {
		st: 1.8,
		lt: 2.3,
		inf: 1.7,
	},
	"2025": {
		st: 1.8,
		lt: 2.3,
		inf: 1.5,
	},
	"2023": {
		st: 1.4,
		lt: 2,
		inf: 0.2,
	},
	"2022": {
		st: -1.4,
		lt: -0.3,
		inf: -1,
	},
	"2021": {
		st: -1.4,
		lt: -0.3,
		inf: -1.5,
	},
	"2020": {
		st: -0.2,
		lt: 0.4,
		inf: 1.5,
	},
	"2019": {
		st: 1.3,
		lt: 1.5,
		inf: 1.5,
	},
	"2018": {
		st: -0.3,
		lt: 0.6,
		inf: 1.5,
	},
	"2017": {
		st: 0,
		lt: 0.7,
		inf: 1.5,
	},
	"2016": {
		st: 0.8,
		lt: 1.5,
		inf: 1.5,
	},
	"2015": {
		st: 0.7,
		lt: 1.4,
		inf: 0.1,
	},
	"2014": {
		st: 0.5,
		lt: 1.9,
		inf: 0.1,
	},
};

/** OMB short/long-term and inflation rates (as fractions) for an AEO year. */
export function ratesForYear(year: number): { st: number; lt: number; inf: number } | undefined {
	const r = RATES[String(year) as keyof typeof RATES];
	if (!r) return undefined;
	const frac = (pct: number) => Math.round(pct * 100) / 10000;
	return { st: frac(r.st), lt: frac(r.lt), inf: frac(r.inf) };
}
