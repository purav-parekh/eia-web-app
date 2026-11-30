import { DIVISION_ORDER, REGION_IDS, SERIES } from "../constants/mappings";
import type { EIARecord } from "../types";

function seriesIds(sector: string): string[] {
	return SERIES[sector].flatMap((base) =>
		DIVISION_ORDER.map((division) => `${base}_NA_${division}_y13dlrpmmbtu`),
	);
}

const API_KEY = import.meta.env.VITE_EIA_API_KEY;

export const default_scenario = (aeoYear: number) => {
	if (aeoYear <= 2025) return `ref${aeoYear}`;
	else return "cb2026";
};

export async function fetchSectorData(
	sector: string,
	aeoYear: number,
	scenarios: string[],
	benchmarkYear: number,
	onProgress?: (msg: string) => void,
): Promise<EIARecord[]> {
	// Proxied to https://api.eia.gov (vite dev server / nginx) to avoid CORS preflight.
	const url = `/eia/v2/aeo/${aeoYear}/data/`;
	const xParams = {
		frequency: "annual",
		data: ["value"],
		facets: {
			tableId: ["3"],
			regionId: REGION_IDS,
			seriesId: seriesIds(sector),
			scenario: scenarios,
		},
		start: String(benchmarkYear),
		sort: [{ column: "period", direction: "desc" }],
		offset: 0,
		length: 5000,
	};

	// api_key must stay in the URL; everything else goes in X-Params.
	const fullUrl = `${url}?api_key=${encodeURIComponent(API_KEY)}`;
	if (onProgress) onProgress(`Fetching ${sector}...`);

	const response = await fetch(fullUrl, {
		headers: { "X-Params": JSON.stringify(xParams) },
	});
	if (!response.ok) {
		throw new Error(`EIA API error ${response.status}: ${await response.text()}`);
	}
	const json = await response.json();
	return json.response.data as EIARecord[];
}

export async function fetchAllSectors(
	aeoYear: number,
	scenarios: string[],
	benchmarkYear: number,
	onProgress?: (sector: string, index: number, total: number) => void,
): Promise<Record<string, EIARecord[]>> {
	const sectors = ["Residential", "Commercial", "Industrial", "Transportation"];
	const result: Record<string, EIARecord[]> = {};
	for (let i = 0; i < sectors.length; i++) {
		const sector = sectors[i];
		if (onProgress) onProgress(sector, i + 1, sectors.length);
		result[sector] = await fetchSectorData(sector, aeoYear, scenarios, benchmarkYear);
		if (i < sectors.length - 1) {
			await new Promise((resolve) => setTimeout(resolve, 5000));
		}
	}
	return result;
}
