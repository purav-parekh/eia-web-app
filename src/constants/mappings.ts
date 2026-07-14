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

export const FUEL_RENAME: Record<string, string> = {
	Propane: "LPG",
	"Residual Fuel Oil": "Residual Oil",
};

export const REGION_RENAME: Record<string, string> = {
	MiddleAtlantic: "MidAtlantic",
	UnitedStates: "U.S. Avg",
};
