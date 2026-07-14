import type { FlatRow } from '../types';

export function computeNominalIndices(
  data: FlatRow[],
  allYears: number[],
  inflationRates: number[]
): Record<number, number[][]> {
  const baseYear = allYears[0];
  const results: Record<number, number[][]> = {};
  for (const rate of inflationRates) {
    results[rate] = data.map(row => {
      const values = row.slice(6) as (number | string | null)[];
      return values.map((v, i) => {
        if (v === '' || v == null) return 0;
        const currentYear = allYears[i];
        return Math.round((v as number) * Math.pow(1 + rate, currentYear - baseYear) * 100) / 100;
      });
    });
  }
  return results;
}
