import type { NestedData, FlatRow } from '../types';
import { parseKey } from './process';

export function computeCompEscRates(dataDicts: NestedData[], nistYear: number): FlatRow[] {
  const periods: [number, number][] = Array.from({ length: 6 }, (_, i) => [
    nistYear + i * 5,
    nistYear + (i + 1) * 5,
  ]);

  const rows: FlatRow[] = [];
  for (const d of dataDicts) {
    for (const [key, fuelData] of d) {
      const [baseYear, scenario, region, division, sector] = parseKey(key);
      for (const [fuel, yearValues] of Object.entries(fuelData)) {
        const row: FlatRow = [baseYear, scenario, region, division, sector, fuel];
        for (const [start, end] of periods) {
          const valStart = yearValues[start];
          const valEnd   = yearValues[end];
          if (valStart == null || valEnd == null) {
            row.push(null);
          } else {
            row.push(Math.round((Math.pow(valEnd / valStart, 1 / 5) - 1) * 1000000) / 1000000);
          }
        }
        rows.push(row);
      }
    }
  }
  return rows;
}

export function compEscPeriodLabels(nistYear: number): string[] {
  return Array.from({ length: 6 }, (_, i) =>
    `${nistYear + i * 5}-${nistYear + (i + 1) * 5}`
  );
}
