import { pct } from '../utils/formatters';
import { WHOLE_YEARS, FRAC_YEARS, ALL_YEARS, APC } from '../constants/defaults';
import type { AppConstants } from '../types';

export function computeSpv(rate: number, years: number[]): number[] {
  return years.map(t => Math.round(1 / Math.pow(1 + rate, t) * 1000) / 1000);
}

export function computeUpv(rate: number, years: number[]): number[] {
  return years.map(t =>
    Math.round(((Math.pow(1 + rate, t) - 1) / (rate * Math.pow(1 + rate, t))) * 1000) / 1000
  );
}

export function upvStarRates(discount: number): number[] {
  return [...new Set([...APC, discount])].sort((a, b) => a - b);
}

export function computeUpvStar(discount: number, rates: number[], years: number[]): number[][] {
  return years.map(n =>
    rates.map(e => {
      if (discount === e) return Math.round(n * 1000) / 1000;
      return Math.round(
        ((1 + e) / (discount - e)) * (1 - Math.pow((1 + e) / (1 + discount), n)) * 1000
      ) / 1000;
    })
  );
}

function padRow(row: (number | string | null)[], width: number): (number | string | null)[] {
  return [...row, ...Array(Math.max(0, width - row.length)).fill(null)];
}

export function mergeMatrices(matrices: (number | string | null)[][][]): (number | string | null)[][] {
  const GAP = [null, null];
  const widths = matrices.slice(0, -1).map(m => Math.max(...m.map(r => r.length)));
  const maxRows = Math.max(...matrices.map(m => m.length));
  const padded  = matrices.map(m => [...m, ...Array(maxRows - m.length).fill([])]);
  return Array.from({ length: maxRows }, (_, ri) => {
    const row: (number | string | null)[] = [];
    for (let mi = 0; mi < padded.length; mi++) {
      const r = padded[mi][ri] ?? [];
      if (mi < padded.length - 1) {
        row.push(...padRow(r as (number | string | null)[], widths[mi]), ...GAP);
      } else {
        row.push(...(r as (number | string | null)[]));
      }
    }
    return row;
  });
}

export function buildNonEnergySheet(constants: AppConstants): (number | string | null)[][] {
  const { doe, st, lt, inf } = constants;
  const { benchmarkYear } = (() => {
    const aeoYear = constants.aeoYear;
    const nistYear = aeoYear === 2024 ? 2023 : aeoYear;
    return { benchmarkYear: nistYear - 1 };
  })();

  const ombDate = `${benchmarkYear}-12-31`;

  const doeSpv = computeSpv(doe, ALL_YEARS);
  const stSpv  = computeSpv(st,  FRAC_YEARS.concat(WHOLE_YEARS.filter(t => t <= 10)));
  const ltSpv  = computeSpv(lt,  ALL_YEARS);
  const doeUpv = computeUpv(doe, WHOLE_YEARS);
  const stUpv  = computeUpv(st,  WHOLE_YEARS.filter(t => t <= 10));
  const ltUpv  = computeUpv(lt,  WHOLE_YEARS);

  const doeRates = [...new Set([...APC, doe, -inf])].sort((a, b) => a - b);
  const stRates  = upvStarRates(st);
  const ltRates  = upvStarRates(lt);
  const table3a  = computeUpvStar(doe, doeRates, WHOLE_YEARS);
  const table3b  = computeUpvStar(st,  stRates,  WHOLE_YEARS.slice(0, 10));
  const table3c  = computeUpvStar(lt,  ltRates,  WHOLE_YEARS);

  const SPV_FOOTNOTES: (number | string | null)[][] = [
    [`a-OMB discount rates as of: ${ombDate}`],
    ['b-Short-term discount rate based on OMB discount rate for 7-year study period.'],
    ['c-Long-term discount rate based on OMB discount rate for 30-year study period.'],
  ];

  const spvHeader: (number | string | null)[][] = [
    [`DOE Discount Rate:`, pct(doe), "Values from 'DiscountRateMemo'"],
    ['OMB Short Term', pct(st)],
    ['OMB Long Term', pct(lt)],
    ['OMB Discount rates as of:', ombDate],
    ['Implied Long Term Inflation Rate:', pct(inf)],
    [],
    ['Table 1. SPV factors for finding the present value of future single costs (non-fuel)'],
    [null, 'Single Present Value (SPV) Factors'],
    [null, 'DOE', 'OMB Discount Rates'],
    [null, 'Discount Rate (a)', 'Short Term (b)', 'Long Term (c)'],
    ['Number of years from base date', pct(doe), pct(st), pct(lt)],
  ];
  const spvData: (number | string | null)[][] = ALL_YEARS.map((t, i) => [
    t,
    doeSpv[i],
    i < stSpv.length ? stSpv[i] : null,
    ltSpv[i],
  ]);
  const spvMatrix = [...spvHeader, ...spvData, ...SPV_FOOTNOTES];

  const upvHeader: (number | string | null)[][] = [
    [], [], [], [], [], [],
    ['Table 2. UPV factors for finding the present value of future single costs (non-fuel)'],
    [null, 'Uniform Present Value (UPV) Factors'],
    [null, 'DOE', 'OMB Discount Rates'],
    [null, 'Discount Rate (a)', 'Short Term (b)', 'Long Term (c)'],
    ['Number of years from base date', pct(doe), pct(st), pct(lt)],
  ];
  const upvData: (number | string | null)[][] = WHOLE_YEARS.map((t, i) => [
    t,
    doeUpv[i],
    i < stUpv.length ? stUpv[i] : null,
    ltUpv[i],
  ]);
  const upvMatrix = [...upvHeader, ...upvData, ...SPV_FOOTNOTES];

  function upvStarMatrix(
    title: string,
    discountLabel: string,
    discount: number,
    rates: number[],
    table: number[][],
    footnote: string,
    years: number[]
  ): (number | string | null)[][] {
    const header: (number | string | null)[][] = [
      [], [], [], [], [], [],
      [`Table ${title}. UPV* factors for finding the present value of annually recurring costs changing at a constant escalation rate, ${discountLabel} discount rate.`],
      [null, `${discountLabel} discount rate (a) = ${pct(discount)}`],
      [null, 'Annual rate of price change'],
      ['Number of years from base date', 'Modified Uniform Present Value (UPV*) Factors (non-fuel)'],
      [null, ...rates.map(pct)],
    ];
    const data: (number | string | null)[][] = years.map((yr, i) =>
      [yr, ...(i < table.length ? table[i] : Array(rates.length).fill(null))]
    );
    return [...header, ...data, [footnote]];
  }

  const m3a = upvStarMatrix('3a', 'DOE',           doe, doeRates, table3a,
    'Note: When discount rate equals price change rate, UPV* = n (years).', WHOLE_YEARS);
  const m3b = upvStarMatrix('3b', 'OMB short-term', st,  stRates,  table3b,
    '(a) Short-term discount rate based on OMB discount rate for 7-year study period.', WHOLE_YEARS.slice(0, 10));
  const m3c = upvStarMatrix('3c', 'OMB long-term',  lt,  ltRates,  table3c,
    '(a) Long-term discount rate based on OMB discount rate for 30-year study period.', WHOLE_YEARS);

  return mergeMatrices([spvMatrix, upvMatrix, m3a, m3b, m3c]);
}
