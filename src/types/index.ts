export interface AppConstants {
	aeoYear: number;
	scenario?: string;
	doe: number;
	st: number;
	lt: number;
	inf: number;
	apiKey: string;
	inflationRates: number[];
}

export type DataSourceMode = "api" | "upload-json" | "upload-excel";

export type FuelYearValues = Record<string, Record<number, number>>;

// Key: JSON.stringify([releaseYear, scenario, region, division, sector])
export type NestedData = Map<string, FuelYearValues>;

export type FlatRow = (string | number | null | undefined)[];

export interface EIARecord {
	regionName: string;
	seriesId: string;
	period: string;
	value: string;
	scenario?: string;
}

export interface PipelineResult {
	allYears: number[];
	apiYears: number[];
	energyPricesOrigRows: FlatRow[];
	energyPricesRows: FlatRow[];
	energyIndicesRows: FlatRow[];
	escalationRatesRows: FlatRow[];
	upvDoe: number[][];
	upvOmb: number[][];
	nominalTables: Record<number, number[][]>;
	nonEnergySheet: (number | string | null)[][];
	compEscRateRows: FlatRow[];
	encostData: Record<string, Record<string, Record<number, number>>>;
}

export type ChartType =
	| "Energy Prices (Original)"
	| "Energy Price Indices"
	| "Escalation Rates"
	| "UPV DOE"
	| "UPV OMB"
	| string; // Nominal Indices (X%)

export type AppStatus = "idle" | "fetching" | "processing" | "complete" | "error";

export interface FetchProgress {
	current: number;
	total: number;
	sector: string;
}
