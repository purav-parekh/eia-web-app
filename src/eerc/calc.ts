import { REGION_RENAME, STATE_TO_DIVISION } from "../constants/mappings";
import { ENCOST_DATASETS, MIN_TERM } from "./data";
import { FUELS, type EercInputs, type EercResult, type FuelKey } from "./types";

export function regionKey(state: string, sector: string): string | null {
	const division = STATE_TO_DIVISION[state];
	if (!division) return null;
	const compact = division.replace(/\s+/g, "");
	return `${REGION_RENAME[compact] ?? compact} ${sector}`;
}

/**
 * Solve for e in sum_{t=1..N} (1+e)^t = C, i.e. ((1+e)^(N+1) - (1+e)) / e = C.
 * Same bracket-and-interpolate scheme as the original EERC so numbers match.
 */
export function solveAnnualAverageRate(C: number, N: number): number {
	if (Math.abs(C - N) < 1e-12) return 0; // flat prices; original loops forever here
	const est = (e: number) => (Math.pow(1 + e, N + 1) - (1 + e)) / e;

	const positive = C - N >= 0;
	let e = positive ? 0.02 : -0.01;
	let diff = est(e) - C;
	let diffNeg = diff < 0;
	const bump = diffNeg === positive ? 0.25 : -0.25;

	for (let i = 0; i < 1000; i++) {
		const prevE = e;
		const prevDiff = diff;
		const prevNeg = diffNeg;
		e = prevE * (1 + bump);
		diff = est(e) - C;
		diffNeg = diff < 0;
		if (diffNeg !== prevNeg) {
			return e + (Math.abs(diff) / (Math.abs(prevDiff) + Math.abs(diff))) * (prevE - e);
		}
	}
	return NaN;
}

/** Real escalation rate (fraction) for one fuel over the contract. null if data does not cover the term. */
export function fuelRate(
	series: Record<string, number> | undefined,
	contractStart: number,
	term: number,
): number | null {
	if (!series) return null;
	const years = Object.keys(series).map(Number);
	if (years.length === 0) return null;
	const base = Math.min(...years);
	if (contractStart + term > Math.max(...years)) return null;

	const price = (year: number) => series[year] || 1;
	let C = 0;
	for (let k = 1; k <= term; k++) C += price(contractStart + k) / price(base);
	return solveAnnualAverageRate(C, term);
}

export function computeEerc(input: EercInputs): EercResult | null {
	const { dataYear, sector, state, shares, contractStart, term, inflation } = input;
	const total = FUELS.reduce((sum, f) => sum + (shares[f] || 0), 0);
	if (Math.abs(total - 100) > 1e-9 || !sector || !state || inflation === null) return null;
	if (!Number.isInteger(term) || term < MIN_TERM) return null;

	const dataset = ENCOST_DATASETS[dataYear];
	const key = regionKey(state, sector);
	const region = key ? dataset?.[key] : undefined;
	if (!region) return null;

	const perFuel: Partial<Record<FuelKey, number>> = {};
	let real = 0;
	for (const fuel of FUELS) {
		const share = shares[fuel] || 0;
		if (share <= 0) continue;
		const rate = fuelRate(region[fuel], contractStart, term);
		if (rate === null || !Number.isFinite(rate)) return null;
		perFuel[fuel] = rate;
		real += share * rate;
	}

	const infl = parseFloat(inflation.toFixed(2));
	const nominal = ((1 + real / 100) * (1 + infl / 100) - 1) * 100;
	return { real, nominal, perFuel };
}
