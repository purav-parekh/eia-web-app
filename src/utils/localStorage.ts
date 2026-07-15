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
