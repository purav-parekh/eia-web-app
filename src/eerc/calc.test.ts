import { describe, expect, it } from "vitest";
import { STATE_TO_DIVISION } from "../constants/mappings";
import { computeEerc, regionKey, solveAnnualAverageRate } from "./calc";
import { ENCOST_DATASETS, EERC_STATES } from "./data";
import type { EercInputs, FuelKey } from "./types";

const zero: Record<FuelKey, number> = {
	Coal: 0,
	"Distillate Oil": 0,
	Electricity: 0,
	"Natural Gas": 0,
	"Residual Oil": 0,
};

const base = (over: Partial<EercInputs> & { fuel?: FuelKey }): EercInputs => {
	const { fuel, ...rest } = over;
	return {
		dataYear: 2025,
		sector: "Commercial",
		state: "Virginia", // South Atlantic
		shares: fuel ? { ...zero, [fuel]: 100 } : zero,
		contractStart: 2025,
		term: 10,
		inflation: 2.3,
		...rest,
	};
};

describe("computeEerc vectors (from original EERC)", () => {
	const cases: [string, Partial<EercInputs> & { fuel: FuelKey }, number, number][] = [
		["2025 SA Comm Electricity 10y", { fuel: "Electricity" }, -1.052, 1.2238],
		["2025 SA Comm Gas 2026 20y", { fuel: "Natural Gas", contractStart: 2026, term: 20 }, 1.8387, 4.181],
		[
			"2025 ENC Ind Coal 15y",
			{ fuel: "Coal", sector: "Industrial", state: "Ohio", term: 15 },
			-0.494,
			1.7947,
		],
		["2024 SA Comm Electricity 10y", { fuel: "Electricity", dataYear: 2024 }, -1.7973, 0.4614],
		["2024 SA Comm Gas 2026 20y", { fuel: "Natural Gas", dataYear: 2024, contractStart: 2026, term: 20 }, 0.1916, 2.496],
	];
	it.each(cases)("%s", (_n, over, real, nominal) => {
		const r = computeEerc(base(over));
		expect(r).not.toBeNull();
		expect(r!.real).toBeCloseTo(real, 3);
		expect(r!.nominal).toBeCloseTo(nominal, 3);
	});
});

describe("computeEerc validation / blending", () => {
	it("blends fuels by share", () => {
		const e = computeEerc(base({ fuel: "Electricity" }))!;
		const g = computeEerc(base({ fuel: "Natural Gas" }))!;
		const mix = computeEerc(base({ shares: { ...zero, Electricity: 60, "Natural Gas": 40 } }))!;
		expect(mix.real).toBeCloseTo(0.6 * e.real + 0.4 * g.real, 9);
	});
	it("null when total != 100", () => {
		expect(computeEerc(base({ shares: { ...zero, Electricity: 99 } }))).toBeNull();
	});
	it("null when term < 10, sector/state missing, inflation null", () => {
		expect(computeEerc(base({ fuel: "Electricity", term: 9 }))).toBeNull();
		expect(computeEerc(base({ fuel: "Electricity", sector: "" }))).toBeNull();
		expect(computeEerc(base({ fuel: "Electricity", state: "" }))).toBeNull();
		expect(computeEerc(base({ fuel: "Electricity", inflation: null }))).toBeNull();
	});
	it("null when term runs past the data, or dataset missing", () => {
		expect(computeEerc(base({ fuel: "Electricity", dataYear: 2024, contractStart: 2028, term: 30 }))).toBeNull();
		expect(computeEerc(base({ fuel: "Electricity", dataYear: 2023 }))).toBeNull();
	});
});

describe("solveAnnualAverageRate", () => {
	it("returns 0 for flat prices instead of looping", () => {
		expect(solveAnnualAverageRate(10, 10)).toBe(0);
	});
	it("inverts the sum formula", () => {
		const e = solveAnnualAverageRate(12, 10);
		const C = (Math.pow(1 + e, 11) - (1 + e)) / e;
		expect(C).toBeCloseTo(12, 2);
	});
});

describe("data coverage", () => {
	it("every state maps to a region present in both datasets", () => {
		for (const year of Object.keys(ENCOST_DATASETS).map(Number)) {
			for (const state of EERC_STATES) {
				for (const sector of ["Commercial", "Industrial"]) {
					const key = regionKey(state, sector)!;
					expect(ENCOST_DATASETS[year][key], `${year} ${state} ${sector} -> ${key}`).toBeDefined();
				}
			}
		}
		expect(Object.keys(STATE_TO_DIVISION).length).toBeGreaterThan(50);
	});
});
