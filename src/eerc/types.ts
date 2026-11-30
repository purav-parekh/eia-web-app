/** region key ("SouthAtlantic Commercial") -> fuel -> year -> real $/MMBtu */
export type EncostType = Record<string, Record<string, Record<string, number>>>;

export const FUELS = ["Coal", "Distillate Oil", "Electricity", "Natural Gas", "Residual Oil"] as const;
export type FuelKey = (typeof FUELS)[number];

export interface EercInputs {
	dataYear: number;
	sector: string;
	state: string;
	/** percent of energy cost savings per fuel, 0-100 */
	shares: Record<FuelKey, number>;
	contractStart: number;
	term: number;
	/** percent, e.g. 2.3 */
	inflation: number | null;
}

export interface EercResult {
	/** percent */
	real: number;
	/** percent */
	nominal: number;
	/** per-fuel real rate as a fraction */
	perFuel: Partial<Record<FuelKey, number>>;
}
