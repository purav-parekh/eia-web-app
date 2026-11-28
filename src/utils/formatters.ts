export function pct(r: number): string {
	return `${String(Math.round(r * 100 * 10000) / 10000).replace(/\.?0+$/, "")}%`;
}

/** Scenarios available per AEO year. */
export function scenariosForYear(aeoYear: number): string[] {
	const y = aeoYear;
	const list: string[] = y <= 2025 ? [`ref${y}`] : ["cb2026", "higheldmd"];
	const inRange = (a: number, b: number) => y >= a && y <= b;

	// Macro growth
	if (inRange(2014, 2023)) list.push("highmacro", "lowmacro");
	if (inRange(2025, 2026)) list.push(`hm${y}`, `lm${y}`);

	// Oil & gas resource / technology / supply
	if (y === 2014) list.push("lowresource", "highresource");
	if (inRange(2015, 2019)) list.push("lowrt", "highrt");
	if (inRange(2021, 2026)) list.push("lowogs", "highogs");

	return list;
}

/** Full-form name for a scenario id. */
export function scenarioFullName(id: string): string {
	if (/^ref\d{4}$/.test(id)) return "Reference case";
	if (/^hm\d{4}$/.test(id)) return "High Economic growth";
	if (/^lm\d{4}$/.test(id)) return "Low Economic growth";
	const names: Record<string, string> = {
		cb2026: "Counterfactual Base Case",
		higheldmd: "High Electricity Demand",
		highmacro: "High Economic Growth",
		lowmacro: "Low Economic Growth",
		lowresource: "Low Oil and Gas Resource",
		highresource: "High Oil and Gas Resource",
		lowrt: "Low Oil and Gas Resource and Technology",
		highrt: "High Oil and Gas Resource and Technology",
		lowogs: "Low Oil and Gas Supply",
		highogs: "High Oil and Gas Supply",
	};
	return names[id] ?? id;
}

/** Selected scenarios valid for the year; falls back to year default. */
export function activeScenarios(aeoYear: number, selected?: string[]): string[] {
	const valid = scenariosForYear(aeoYear);
	const picked = (selected ?? []).filter((s) => valid.includes(s));
	return picked.length ? picked : [derivedConstants(aeoYear).scenario];
}

export function derivedConstants(aeoYear: number) {
	const nistYear = aeoYear === 2024 ? 2023 : aeoYear;
	const benchmarkYear = nistYear - 1;
	const scenario = aeoYear >= 2026 ? `cb${aeoYear}` : `ref${aeoYear}`;
	const eiaUrl = `https://api.eia.gov/v2/aeo/${aeoYear}/data/`;
	return { nistYear, benchmarkYear, scenario, eiaUrl };
}

/** True if a result row's case (ref20xx normalized to "ref") belongs to a scenario tab id. */
export function scenarioMatches(rowCase: string, scenario: string): boolean {
	const norm = (x: string) => (x.startsWith("ref20") ? "ref" : x);
	return norm(rowCase) === norm(scenario);
}
