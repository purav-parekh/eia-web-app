export function pct(r: number): string {
  return `${String(Math.round(r * 100 * 10000) / 10000).replace(/\.?0+$/, '')}%`;
}

/** Scenarios available per AEO year: 2014-2025 ref{year}; 2026 cb2026 + higheldmd. */
export function scenariosForYear(aeoYear: number): string[] {
  return aeoYear <= 2025 ? [`ref${aeoYear}`] : ['cb2026', 'higheldmd'];
}

/** Selected scenarios valid for the year; falls back to year default. */
export function activeScenarios(aeoYear: number, selected?: string[]): string[] {
  const valid = scenariosForYear(aeoYear);
  const picked = (selected ?? []).filter((s) => valid.includes(s));
  return picked.length ? picked : [derivedConstants(aeoYear).scenario];
}

export function derivedConstants(aeoYear: number) {
  const nistYear      = aeoYear === 2024 ? 2023 : aeoYear;
  const benchmarkYear = nistYear - 1;
  const scenario      = aeoYear >= 2026 ? `cb${aeoYear}` : `ref${aeoYear}`;
  const eiaUrl        = `https://api.eia.gov/v2/aeo/${aeoYear}/data/`;
  return { nistYear, benchmarkYear, scenario, eiaUrl };
}
