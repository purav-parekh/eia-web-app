import type { FlatRow } from '../types';

export function originalData(row: FlatRow): FlatRow {
  return [...row];
}

// Divide all year values by the value at index 7 (NIST_YEAR = first year after benchmark)
export function normalizeTableE(row: FlatRow): FlatRow {
  const base   = row[7] as number;
  const result = [...row];
  for (let i = 6; i < row.length; i++) {
    const v = row[i];
    result[i] = (v !== '' && v !== null && v !== undefined && base !== 0) ? (v as number) / base : 0;
  }
  return result;
}

// Year-over-year percentage change
export function normalizeTableF(row: FlatRow): FlatRow {
  const base   = row[6] as number;
  const result = [...row];
  for (let i = 6; i < row.length; i++) {
    const raw  = row[i];
    const prev = row[i - 1] as number;
    if (raw === '' || raw === null || raw === undefined) { result[i] = 0; continue; }
    const v = raw as number;
    if (i === 6) {
      result[i] = base !== 0 ? v / base - 1 : 0;
    } else {
      result[i] = prev !== 0 ? v / prev - 1 : 0;
    }
  }
  return result;
}
