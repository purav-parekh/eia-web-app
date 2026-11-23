export const FUEL_MAP: Record<string, string> = {
	ng: "Natural Gas",
	dfo: "Distillate Oil",
	prop: "Propane",
	elc: "Electricity",
	rfl: "Residual Fuel Oil",
	rfo: "Residual Fuel Oil",
	oic: "Coal",
	mgs: "Motor Gasoline",
	dfu: "Diesel Fuel",
};

export const DIVISION_TO_REGION: Record<string, string> = {
	"East North Central": "Midwest",
	"West North Central": "Midwest",
	"East South Central": "South",
	"West South Central": "South",
	"South Atlantic": "South",
	"Middle Atlantic": "Northeast",
	"New England": "Northeast",
	Mountain: "West",
	Pacific: "West",
	"United States": "United States",
};

export const DIVISION_ABBREV: Record<string, string> = {
	"West North Central": "wnc",
	"East North Central": "enc",
	Pacific: "pcf",
	"Middle Atlantic": "mdatl",
	"New England": "neengl",
	Mountain: "mtn",
	"United States": "NA",
	"West South Central": "wsc",
	"East South Central": "esc",
	"South Atlantic": "soatl",
};

export const SERIES: Record<string, string[]> = {
	Residential: ["prce_real_resd_NA_dfo", "prce_real_resd_NA_elc", "prce_real_resd_NA_ng", "prce_real_resd_NA_prop"],
	Commercial: [
		"prce_real_comm_NA_dfo",
		"prce_real_comm_NA_elc",
		"prce_real_comm_NA_ng",
		"prce_real_comm_NA_prop",
		"prce_real_comm_NA_rfl",
	],
	Industrial: [
		"prce_real_idal_NA_dfo",
		"prce_real_idal_NA_elc",
		"prce_real_idal_NA_ng",
		"prce_real_idal_NA_oic",
		"prce_real_idal_NA_prop",
		"prce_real_idal_NA_rfo",
	],
	Transportation: ["prce_real_trn_NA_mgs", "prce_real_trn_NA_dfu"],
};

export const SECTOR_ORDER = ["Residential", "Commercial", "Industrial", "Transportation"];
export const DIVISION_ORDER = ["wnc", "enc", "pcf", "mdatl", "neengl", "mtn", "NA", "wsc", "esc", "soatl"];
export const FUEL_TYPE_ORDER = ["dfo", "prop", "ng", "elc", "rfo", "rfl", "oic", "mgs", "dfu"];

export const REGION_IDS = Array.from({ length: 10 }, (_, i) => `1-${i}`);

export const STATE_TO_DIVISION: Record<string, string> = {
	"United States": "United States",
	// New England
	"Connecticut": "New England",
	"Maine": "New England",
	"Massachusetts": "New England",
	"New Hampshire": "New England",
	"Rhode Island": "New England",
	"Vermont": "New England",
	// Middle Atlantic
	"New Jersey": "Middle Atlantic",
	"New York": "Middle Atlantic",
	"Pennsylvania": "Middle Atlantic",
	// East North Central
	"Illinois": "East North Central",
	"Indiana": "East North Central",
	"Michigan": "East North Central",
	"Ohio": "East North Central",
	"Wisconsin": "East North Central",
	// West North Central
	"Iowa": "West North Central",
	"Kansas": "West North Central",
	"Minnesota": "West North Central",
	"Missouri": "West North Central",
	"Nebraska": "West North Central",
	"North Dakota": "West North Central",
	"South Dakota": "West North Central",
	// South Atlantic
	"Delaware": "South Atlantic",
	"Florida": "South Atlantic",
	"Georgia": "South Atlantic",
	"Maryland": "South Atlantic",
	"North Carolina": "South Atlantic",
	"South Carolina": "South Atlantic",
	"Virginia": "South Atlantic",
	"West Virginia": "South Atlantic",
	"District of Columbia": "South Atlantic",
	// East South Central
	"Alabama": "East South Central",
	"Kentucky": "East South Central",
	"Mississippi": "East South Central",
	"Tennessee": "East South Central",
	// West South Central
	"Arkansas": "West South Central",
	"Louisiana": "West South Central",
	"Oklahoma": "West South Central",
	"Texas": "West South Central",
	// Mountain
	"Arizona": "Mountain",
	"Colorado": "Mountain",
	"Idaho": "Mountain",
	"Montana": "Mountain",
	"Nevada": "Mountain",
	"New Mexico": "Mountain",
	"Utah": "Mountain",
	"Wyoming": "Mountain",
	// Pacific
	"Alaska": "Pacific",
	"California": "Pacific",
	"Hawaii": "Pacific",
	"Oregon": "Pacific",
	"Washington": "Pacific",
};

export const FUEL_RENAME: Record<string, string> = {
	Propane: "LPG",
	"Residual Fuel Oil": "Residual Oil",
};

export const REGION_RENAME: Record<string, string> = {
	MiddleAtlantic: "MidAtlantic",
	UnitedStates: "U.S. Avg",
};
