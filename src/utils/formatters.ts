export function pct(r: number): string {
  return `${String(Math.round(r * 100 * 10000) / 10000).replace(/\.?0+$/, '')}%`;
}

export function derivedConstants(aeoYear: number) {
  const nistYear      = aeoYear === 2024 ? 2023 : aeoYear;
  const benchmarkYear = nistYear - 1;
  const scenario      = aeoYear >= 2026 ? `cb${aeoYear}` : `ref${aeoYear}`;
  const eiaUrl        = `https://api.eia.gov/v2/aeo/${aeoYear}/data/`;
  return { nistYear, benchmarkYear, scenario, eiaUrl };
}
