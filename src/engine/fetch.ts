import { DIVISION_ORDER, REGION_IDS, SERIES } from "../constants/mappings";
import type { EIARecord } from "../types";

function buildSeriesParams(sector: string): string {
	const parts: string[] = [];
	for (const base of SERIES[sector]) {
		for (const division of DIVISION_ORDER) {
			parts.push(`facets[seriesId][]=${base}_NA_${division}_y13dlrpmmbtu`);
		}
	}
	return parts.join("&");
}

const API_KEY = import.meta.env.VITE_EIA_API_KEY;

const REGION_PARAMS = REGION_IDS.map((id) => `facets[regionId][]=${id}`).join("&");

export const default_scenario = (aeoYear: number) => {
	if (aeoYear <= 2025) return `ref${aeoYear}`;
	else return "cb2026";
};

export async function fetchSectorData(
	sector: string,
	aeoYear: number,
	scenario: string,
	benchmarkYear: number,
	apiKey: string,
	onProgress?: (msg: string) => void,
): Promise<EIARecord[]> {
	const url = `https://api.eia.gov/v2/aeo/${aeoYear}/data/`;
	const seriesParams = buildSeriesParams(sector);
	const params = new URLSearchParams({
		frequency: "annual",
		"data[0]": "value",
		"facets[scenario][]": default_scenario(aeoYear),
		"facets[tableId][]": "3",
		start: String(benchmarkYear),
		"sort[0][column]": "period",
		"sort[0][direction]": "desc",
		offset: "0",
		length: "5000",
		api_key: API_KEY,
	});

	const fullUrl = `${url}?${REGION_PARAMS}&${seriesParams}&${params.toString()}`;
	if (onProgress) onProgress(`Fetching ${sector}...`);

	const response = await fetch(fullUrl);
	if (!response.ok) {
		throw new Error(`EIA API error ${response.status}: ${await response.text()}`);
	}
	const json = await response.json();
	return json.response.data as EIARecord[];
}

export async function fetchAllSectors(
	aeoYear: number,
	scenario: string,
	benchmarkYear: number,
	apiKey: string,
	onProgress?: (sector: string, index: number, total: number) => void,
): Promise<Record<string, EIARecord[]>> {
	const sectors = ["Residential", "Commercial", "Industrial", "Transportation"];
	const result: Record<string, EIARecord[]> = {};
	for (let i = 0; i < sectors.length; i++) {
		const sector = sectors[i];
		if (onProgress) onProgress(sector, i + 1, sectors.length);
		result[sector] = await fetchSectorData(sector, aeoYear, scenario, benchmarkYear, apiKey);
		if (i < sectors.length - 1) {
			await new Promise((resolve) => setTimeout(resolve, 5000));
		}
	}
	return result;
}
