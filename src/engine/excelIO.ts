import * as XLSX from 'xlsx';
import type { PipelineResult, FlatRow, NestedData, EIARecord } from '../types';
import type { AppConstants } from '../types';
import { DIVISION_TO_REGION } from '../constants/mappings';
import { activeScenarios, derivedConstants } from '../utils/formatters';
import { compEscPeriodLabels } from './compEscRates';

// ── Generate workbook ─────────────────────────────────────────────────────────

function makeSheet(headers: (string | number | null)[], rows: FlatRow[]): XLSX.WorkSheet {
  return XLSX.utils.aoa_to_sheet([headers, ...rows]);
}

export function generateWorkbook(result: PipelineResult, constants: AppConstants): XLSX.WorkBook {
  const { nistYear } = derivedConstants(constants.aeoYear);
  const {
    allYears, energyPricesOrigRows, energyPricesRows, energyIndicesRows,
    escalationRatesRows, upvDoe, upvOmb, nominalTables, nonEnergySheet,
    compEscRateRows,
  } = result;

  const baseHeaders: (string | number)[] = [
    'Release Year', 'Case', 'Region', 'Division', 'Sector', 'Fuel Type',
    ...allYears.map(String),
  ];

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, makeSheet(baseHeaders, energyPricesOrigRows), 'energy-prices-original');
  XLSX.utils.book_append_sheet(wb, makeSheet(baseHeaders, energyPricesRows),     'energy-prices');
  XLSX.utils.book_append_sheet(wb, makeSheet(baseHeaders, energyIndicesRows),    'energy-price-indices');
  XLSX.utils.book_append_sheet(wb, makeSheet(baseHeaders, escalationRatesRows),  'energy-escalation-rates');

  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(nonEnergySheet), 'Indices - Non-Energy (new A)');

  // Nominal indices
  const nomHeaders: (string | number)[] = [
    'Release Year', 'Case', 'Region', 'Division', 'Sector', 'Fuel Type', 'Inflation Rate',
    ...allYears.map(String),
  ];
  const nomRows: FlatRow[] = [];
  for (let ri = 0; ri < energyIndicesRows.length; ri++) {
    const meta = energyIndicesRows[ri].slice(0, 6);
    for (const rate of constants.inflationRates) {
      const vals = nominalTables[rate]?.[ri] ?? [];
      nomRows.push([...meta, rate, ...vals]);
    }
  }
  XLSX.utils.book_append_sheet(wb, makeSheet(nomHeaders, nomRows), 'Indices - Nominal (new S)');

  // UPV sheets — columns are study period years 1..N
  const numUpvYears = upvDoe[0]?.length ?? 0;
  const upvHeaders: (string | number)[] = [
    'Release Year', 'Case', 'Region', 'Division', 'Sector', 'Fuel Type',
    ...Array.from({ length: numUpvYears }, (_, i) => i + 1),
  ];
  const upvDoeRows = energyIndicesRows.map((row, i) => [...row.slice(0, 6), ...(upvDoe[i] ?? [])]);
  const upvOmbRows = energyIndicesRows.map((row, i) => [...row.slice(0, 6), ...(upvOmb[i] ?? [])]);
  XLSX.utils.book_append_sheet(wb, makeSheet(upvHeaders, upvDoeRows), 'UPV - DOE (new Ba)');
  XLSX.utils.book_append_sheet(wb, makeSheet(upvHeaders, upvOmbRows), 'UPV - OMB (new Bb)');

  // Comp esc rates
  const periodLabels = compEscPeriodLabels(nistYear);
  const escHeaders: (string | number)[] = [
    'Release Year', 'Case', 'Region', 'Division', 'Sector', 'Fuel Type', ...periodLabels,
  ];
  XLSX.utils.book_append_sheet(wb, makeSheet(escHeaders, compEscRateRows), 'Comp Esc Rates (new Cb)');

  return wb;
}

export function downloadWorkbook(result: PipelineResult, constants: AppConstants): void {
  const { nistYear } = derivedConstants(constants.aeoYear);
  const scenario = activeScenarios(constants.aeoYear, constants.scenarios).join('+');
  const wb = generateWorkbook(result, constants);
  XLSX.writeFile(wb, `EIA_Data_${nistYear}_${scenario}.xlsx`);
}

// ── Parse uploaded Excel ──────────────────────────────────────────────────────

export function parseUploadedExcel(file: File): Promise<NestedData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb   = XLSX.read(data, { type: 'array' });
        const ws   = wb.Sheets['energy-prices'];
        if (!ws) throw new Error('Sheet "energy-prices" not found in uploaded file.');

        const rows = XLSX.utils.sheet_to_json<(string | number)[]>(ws, { header: 1 }) as (string | number)[][];
        const headerRow = rows[0];
        const yearCols  = (headerRow as (string | number)[]).slice(6).map(Number);
        const nested: NestedData = new Map();

        for (let ri = 1; ri < rows.length; ri++) {
          const row = rows[ri];
          if (!row || row.length < 7) continue;
          const releaseYear = row[0];
          const scenario    = row[1];
          const division    = String(row[3]);
          const sector      = String(row[4]);
          const fuel        = String(row[5]);
          const region      = DIVISION_TO_REGION[division] ?? division;
          const key = JSON.stringify([releaseYear, scenario, region, division, sector]);

          if (!nested.has(key)) nested.set(key, {});
          const fuelMap = nested.get(key)!;
          if (!fuelMap[fuel]) fuelMap[fuel] = {};
          for (let ci = 0; ci < yearCols.length; ci++) {
            const v = row[6 + ci];
            if (v !== '' && v != null) {
              fuelMap[fuel][yearCols[ci]] = Number(v);
            }
          }
        }
        resolve(nested);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsArrayBuffer(file);
  });
}

// ── Parse uploaded EIA JSON ───────────────────────────────────────────────────

export function parseUploadedJson(file: File): Promise<Record<string, EIARecord[]>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target!.result as string);
        if (json.response?.data) {
          throw new Error(
            'Single-sector EIA JSON detected. Upload a multi-sector JSON saved from this app, or use "Fetch from API".'
          );
        }
        const sectors = ['Residential', 'Commercial', 'Industrial', 'Transportation'];
        const result: Record<string, EIARecord[]> = {};
        for (const s of sectors) {
          if (!json[s]) throw new Error(`Missing sector "${s}" in uploaded JSON.`);
          result[s] = json[s];
        }
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
}
