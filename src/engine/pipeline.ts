import type { EIARecord, NestedData, PipelineResult } from '../types';
import type { AppConstants } from '../types';
import { derivedConstants, activeScenarios } from '../utils/formatters';
import { processData, extrapolateData, mergeDicts, getAllYears, buildFlatRows } from './process';
import { originalData, normalizeTableE, normalizeTableF } from './normalize';
import { buildNonEnergySheet } from './nonEnergy';
import { computeUpvTable } from './upvSheets';
import { computeNominalIndices } from './nominal';
import { computeCompEscRates } from './compEscRates';
import { buildEncost } from './encost';

const SECTORS = ['Residential', 'Commercial', 'Industrial', 'Transportation'];

export function runPipeline(
  rawData: Record<string, EIARecord[]>,
  constants: AppConstants
): PipelineResult {
  const { nistYear, benchmarkYear, scenario } = derivedConstants(constants.aeoYear);

  // Process each sector — clean + original
  const cleanMaps:  NestedData[] = [];
  const origMaps:   NestedData[] = [];

  for (const sector of SECTORS) {
    const raw = rawData[sector] ?? [];
    cleanMaps.push(processData(raw, sector, nistYear, scenario, true));
    origMaps.push(processData(raw, sector, nistYear, scenario, false));
  }

  // Extrapolate clean data only
  const extMaps = cleanMaps.map(m => extrapolateData(m, 43));

  // Merge
  const combined     = mergeDicts(extMaps);
  const combinedOrig = mergeDicts(origMaps);

  const allYears = getAllYears(extMaps, 43);

  // Build flat rows
  const energyPricesOrigRows = buildFlatRows(combinedOrig, allYears, originalData);
  const energyPricesRows     = buildFlatRows(combined,     allYears, originalData);
  const energyIndicesRows    = buildFlatRows(combined,     allYears, normalizeTableE);
  const escalationRatesRows  = buildFlatRows(combined,     allYears, normalizeTableF);

  // API years = years that have actual data (not extrapolated)
  const yearSet = new Set<number>();
  for (const row of energyPricesOrigRows) {
    const vals = row.slice(6);
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] !== '' && vals[i] != null) yearSet.add(allYears[i]);
    }
  }
  const apiYears = [...yearSet].sort((a, b) => a - b);

  // UPV
  const upvDoe = computeUpvTable(energyIndicesRows, () => constants.doe);
  const upvOmb = computeUpvTable(energyIndicesRows, (y) => y <= 10 ? constants.st : constants.lt);

  // Nominal indices
  const nominalTables = computeNominalIndices(energyIndicesRows, allYears, constants.inflationRates);

  // Non-energy sheet
  const nonEnergySheet = buildNonEnergySheet(constants);

  // Comp esc rates (exclude Transportation from encost but include in esc rates)
  const compEscRateRows = computeCompEscRates(extMaps, nistYear);

  // Encost (Residential, Commercial, Industrial only)
  // Encost labels have no scenario dimension -> use primary (first) selected scenario only
  const primary = activeScenarios(constants.aeoYear, constants.scenarios)[0];
  const primaryKey = primary.startsWith('ref20') ? 'ref' : primary;
  const encostMaps = extMaps.slice(0, 3).map((m) => {
    const f: NestedData = new Map();
    for (const [k, v] of m) if (JSON.parse(k)[1] === primaryKey) f.set(k, v);
    return f;
  });
  const encostData = buildEncost(encostMaps, benchmarkYear);

  return {
    allYears,
    apiYears,
    energyPricesOrigRows,
    energyPricesRows,
    energyIndicesRows,
    escalationRatesRows,
    upvDoe,
    upvOmb,
    nominalTables,
    nonEnergySheet,
    compEscRateRows,
    encostData,
  };
}

// Pipeline entry for Excel upload (data already processed/zero-filled)
export function runPipelineFromExcel(
  nested: NestedData,
  constants: AppConstants
): PipelineResult {
  const { nistYear, benchmarkYear } = derivedConstants(constants.aeoYear);

  // Split nested by sector for encost (need non-transport only)
  // We can't easily split by sector from merged nested, so run full pipeline
  const extMap = extrapolateData(nested, 43);
  const allYears = getAllYears([extMap], 43);

  const energyPricesRows    = buildFlatRows(extMap, allYears, originalData);
  const energyIndicesRows   = buildFlatRows(extMap, allYears, normalizeTableE);
  const escalationRatesRows = buildFlatRows(extMap, allYears, normalizeTableF);

  const apiYears = allYears; // Excel already has real data — treat all years as "api"

  const upvDoe = computeUpvTable(energyIndicesRows, () => constants.doe);
  const upvOmb = computeUpvTable(energyIndicesRows, (y) => y <= 10 ? constants.st : constants.lt);

  const nominalTables  = computeNominalIndices(energyIndicesRows, allYears, constants.inflationRates);
  const nonEnergySheet = buildNonEnergySheet(constants);
  const compEscRateRows = computeCompEscRates([extMap], nistYear);

  // Filter non-transport for encost
  const nonTransport: NestedData = new Map();
  for (const [k, v] of extMap) {
    const parsed = JSON.parse(k) as [number, string, string, string, string];
    if (parsed[4] !== 'Transportation') nonTransport.set(k, v);
  }
  const encostData = buildEncost([nonTransport], benchmarkYear);

  return {
    allYears,
    apiYears,
    energyPricesOrigRows: energyPricesRows, // no original vs clean distinction for Excel upload
    energyPricesRows,
    energyIndicesRows,
    escalationRatesRows,
    upvDoe,
    upvOmb,
    nominalTables,
    nonEnergySheet,
    compEscRateRows,
    encostData,
  };
}
