import type { CachedData, EIARecord } from '../types';

const CACHE_PREFIX = 'eia_data_';
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function getCacheKey(aeoYear: number, scenario: string, benchmarkYear: number): string {
  return `${CACHE_PREFIX}${aeoYear}_${scenario}_${benchmarkYear}`;
}

export function loadCachedData(cacheKey: string): CachedData | null {
  try {
    const raw = localStorage.getItem(cacheKey);
    if (!raw) return null;
    const parsed: CachedData = JSON.parse(raw);
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      localStorage.removeItem(cacheKey);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(cacheKey);
    return null;
  }
}

export function saveCachedData(
  cacheKey: string,
  data: Record<string, EIARecord[]>,
  aeoYear: number,
  scenario: string,
  benchmarkYear: number,
): void {
  const entry: CachedData = { data, aeoYear, scenario, benchmarkYear, timestamp: Date.now() };
  try {
    localStorage.setItem(cacheKey, JSON.stringify(entry));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      clearAllCachedData();
      try {
        localStorage.setItem(cacheKey, JSON.stringify(entry));
      } catch {
        // Storage too full even after clearing — skip caching
      }
    }
  }
}

export function clearAllCachedData(): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith(CACHE_PREFIX)) keysToRemove.push(k);
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}

/** Merge per-sector record arrays. */
export function mergeSectorData(
  a: Record<string, EIARecord[]>,
  b: Record<string, EIARecord[]>,
): Record<string, EIARecord[]> {
  const out: Record<string, EIARecord[]> = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = [...(a[k] ?? []), ...(b[k] ?? [])];
  return out;
}

/** Load each scenario's cache entry; returns merged data of the cached ones and the list still missing. */
export function loadScenarioCaches(aeoYear: number, scenarios: string[], benchmarkYear: number) {
  let data: Record<string, EIARecord[]> | null = null;
  let timestamp: number | null = null;
  const missing: string[] = [];
  for (const s of scenarios) {
    const c = loadCachedData(getCacheKey(aeoYear, s, benchmarkYear));
    if (!c) {
      missing.push(s);
      continue;
    }
    data = data ? mergeSectorData(data, c.data) : c.data;
    timestamp = timestamp === null ? c.timestamp : Math.min(timestamp, c.timestamp);
  }
  return { data, timestamp, missing };
}

/** Save fetched data split per scenario (records without a scenario go to the sole requested one). */
export function saveScenarioCaches(
  raw: Record<string, EIARecord[]>,
  requested: string[],
  aeoYear: number,
  benchmarkYear: number,
): void {
  for (const s of requested) {
    const part: Record<string, EIARecord[]> = {};
    for (const [sector, recs] of Object.entries(raw)) {
      part[sector] = recs.filter((r) => (r.scenario ?? (requested.length === 1 ? s : "")) === s);
    }
    saveCachedData(getCacheKey(aeoYear, s, benchmarkYear), part, aeoYear, s, benchmarkYear);
  }
}
