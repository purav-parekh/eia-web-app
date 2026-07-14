import type { NestedData } from '../types';
import { parseKey } from './process';
import { FUEL_RENAME, REGION_RENAME } from '../constants/mappings';

export function buildEncost(
  dataDicts: NestedData[],
  benchmarkYear: number
): Record<string, Record<string, Record<number, number>>> {
  const encost: Record<string, Record<string, Record<number, number>>> = {};
  for (const d of dataDicts) {
    for (const [key, fuelData] of d) {
      const [, , , division, sector] = parseKey(key);
      let regionKey = division.replace(/\s+/g, '');
      regionKey = REGION_RENAME[regionKey] ?? regionKey;
      const label = `${regionKey} ${sector}`;
      if (!encost[label]) encost[label] = {};
      for (const [fuelRaw, yearValues] of Object.entries(fuelData)) {
        const fuel = FUEL_RENAME[fuelRaw] ?? fuelRaw;
        if (!encost[label][fuel]) encost[label][fuel] = {};
        for (const [y, v] of Object.entries(yearValues)) {
          const year = Number(y);
          if (year !== benchmarkYear) {
            encost[label][fuel][year] = v;
          }
        }
      }
    }
  }
  return encost;
}

export function formatEncostTs(encostData: Record<string, Record<string, Record<number, number>>>, aeoYear: number): string {
  return (
    `import { EncostType } from "./Formats";\n\n` +
    `export const encost_${aeoYear}:EncostType = ` +
    JSON.stringify(encostData, null, 4) +
    ';'
  );
}
