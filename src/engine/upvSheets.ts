import type { FlatRow } from '../types';

export function computeUpvTable(data: FlatRow[], rateFn: (year: number) => number): number[][] {
  return data.map(row => {
    const values = row.slice(7) as (number | string | null)[];
    let prevVal: number | null = null;
    return values.map((v, idx) => {
      const year = idx + 1;
      if (v === '' || v == null) return 0;
      const discounted = (v as number) / Math.pow(1 + rateFn(year), year);
      const result     = prevVal === null ? discounted : prevVal + discounted;
      prevVal = result;
      return Math.round(result * 1000) / 1000;
    });
  });
}
