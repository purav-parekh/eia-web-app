import type { EIARecord, FuelYearValues, NestedData, FlatRow } from '../types';
import { FUEL_MAP, DIVISION_TO_REGION, DIVISION_ABBREV, DIVISION_ORDER, SECTOR_ORDER } from '../constants/mappings';

function makeKey(releaseYear: number, scenario: string, region: string, division: string, sector: string): string {
  return JSON.stringify([releaseYear, scenario, region, division, sector]);
}

export function parseKey(key: string): [number, string, string, string, string] {
  return JSON.parse(key);
}

export function fillZeros(data: EIARecord[]): EIARecord[] {
  const result = data.map(r => ({ ...r }));
  for (const row of result) {
    if (parseFloat(row.value) === 0) {
      const division  = row.regionName;
      const region    = DIVISION_TO_REGION[division] ?? division;
      const year      = row.period;
      const fuelCode  = row.seriesId.split('_')[4];
      for (const other of result) {
        if (
          (DIVISION_TO_REGION[other.regionName] ?? other.regionName) === region &&
          other.seriesId.split('_')[4] === fuelCode &&
          other.period === year &&
          other.scenario === row.scenario &&
          parseFloat(other.value) > 0
        ) {
          row.value = other.value;
          break;
        }
      }
    }
  }
  return result;
}

export function processData(
  data: EIARecord[],
  sector: string,
  nistYear: number,
  scenario: string,
  fixZeros: boolean
): NestedData {
  const input = fixZeros ? fillZeros(data) : data;
  const nested: NestedData = new Map();

  for (const item of input) {
    const division = item.regionName;
    const region   = DIVISION_TO_REGION[division] ?? division;
    const parts    = item.seriesId.split('_');
    const fuelCode = parts[4];
    const fuel     = FUEL_MAP[fuelCode] ?? 'Unknown';
    const year     = parseInt(item.period, 10);
    const value    = parseFloat(item.value);

    const itemScenario = item.scenario ?? scenario;
    const scenarioKey  = itemScenario.startsWith('ref20') ? 'ref' : itemScenario;
    const key = makeKey(nistYear, scenarioKey, region, division, sector);
    if (!nested.has(key)) nested.set(key, {});
    const fuelData = nested.get(key)!;
    if (!fuelData[fuel]) fuelData[fuel] = {};
    fuelData[fuel][year] = value;
  }
  return nested;
}

export function extrapolateData(nested: NestedData, targetYears = 43): NestedData {
  const result: NestedData = new Map();
  for (const [key, fuelData] of nested) {
    const newFuelData: FuelYearValues = {};
    for (const [fuel, yearValues] of Object.entries(fuelData)) {
      const sortedYears = Object.keys(yearValues).map(Number).sort((a, b) => a - b);
      newFuelData[fuel] = { ...yearValues };
      const toAdd = targetYears - sortedYears.length;
      if (toAdd <= 0 || sortedYears.length < 5) continue;
      const last5 = sortedYears.slice(-5);
      let sumChange = 0;
      for (let i = 1; i < 5; i++) {
        sumChange += yearValues[last5[i]] - yearValues[last5[i - 1]];
      }
      const avgChange = sumChange / 4;
      const lastYear  = sortedYears[sortedYears.length - 1];
      const lastValue = yearValues[lastYear];
      for (let i = 1; i <= toAdd; i++) {
        newFuelData[fuel][lastYear + i] = lastValue + i * avgChange;
      }
    }
    result.set(key, newFuelData);
  }
  return result;
}

function sortKey(key: string): [number, number, string] {
  const [, , , division, sector] = parseKey(key);
  const abbrev       = DIVISION_ABBREV[division] ?? division;
  const sectorRank   = SECTOR_ORDER.indexOf(sector);
  const divisionRank = DIVISION_ORDER.indexOf(abbrev);
  return [
    sectorRank   === -1 ? SECTOR_ORDER.length   : sectorRank,
    divisionRank === -1 ? DIVISION_ORDER.length : divisionRank,
    division,
  ];
}

export function mergeDicts(dataDicts: NestedData[]): NestedData {
  const combined: NestedData = new Map();
  for (const d of dataDicts) {
    for (const [key, fuelData] of d) {
      if (!combined.has(key)) combined.set(key, {});
      const existing = combined.get(key)!;
      for (const [fuel, yearValues] of Object.entries(fuelData)) {
        if (fuel in existing) {
          throw new Error(`Collision: key=${key}, fuel=${fuel}`);
        }
        existing[fuel] = { ...yearValues };
      }
    }
  }
  // Sort by sectorRank, divisionRank
  const sorted = new Map(
    [...combined.entries()].sort((a, b) => {
      const ka = sortKey(a[0]);
      const kb = sortKey(b[0]);
      for (let i = 0; i < 3; i++) {
        if (ka[i] < kb[i]) return -1;
        if (ka[i] > kb[i]) return 1;
      }
      return 0;
    })
  );
  // Sort fuels inside each key
  for (const [k, v] of sorted) {
    sorted.set(k, Object.fromEntries(Object.entries(v).sort()));
  }
  return sorted;
}

export function getAllYears(nestedDicts: NestedData[], target = 43): number[] {
  const allYears = new Set<number>();
  for (const nd of nestedDicts) {
    for (const fuelData of nd.values()) {
      for (const yearValues of Object.values(fuelData)) {
        for (const y of Object.keys(yearValues)) allYears.add(Number(y));
      }
    }
  }
  const sorted = [...allYears].sort((a, b) => a - b);
  let last = sorted[sorted.length - 1];
  while (sorted.length < target) sorted.push(++last);
  return sorted;
}

export function buildFlatRows(
  combined: NestedData,
  allYears: number[],
  transform: (row: FlatRow) => FlatRow
): FlatRow[] {
  const rows: FlatRow[] = [];
  for (const [key, fuelData] of combined) {
    const [releaseYear, scenario, region, division, sector] = parseKey(key);
    for (const [fuel, yearValues] of Object.entries(fuelData)) {
      const row: FlatRow = [releaseYear, scenario, region, division, sector, fuel];
      for (const y of allYears) {
        const v = yearValues[y];
        row.push(v !== undefined ? v : '');
      }
      rows.push(transform(row));
    }
  }
  return rows;
}
