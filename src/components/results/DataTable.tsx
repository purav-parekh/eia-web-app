import { useEffect, useMemo, useState } from "react";
import { STATE_TO_DIVISION } from "../../constants/mappings";
import { useApp } from "../../context/AppContext";
import type { FlatRow } from "../../types";
import { scenarioMatches } from "../../utils/formatters";
import { getDataForChart } from "./ChartPanel";

const PAGE_SIZE = 50;
const META_HEADERS = ["Release Year", "Case", "Region", "Division", "Sector", "Fuel"];

export default function DataTable({ scenario }: { scenario: string }) {
	const { state } = useApp();
	const { pipelineResult: result, selectedChart, selectedSectors, selectedStates, selectedFuels } = state;
	const [page, setPage] = useState(0);

	useEffect(() => setPage(0), [scenario, selectedChart, selectedSectors, selectedStates, selectedFuels]);

	const view = useMemo(() => {
		if (!result) return null;
		const data = getDataForChart(selectedChart, result, result.allYears, result.apiYears);
		if (!data) return null;
		const divisions = new Set(selectedStates.map((s) => STATE_TO_DIVISION[s] ?? s));
		const out: { meta: FlatRow; values: (string | number | null | undefined)[] }[] = [];
		data.metaRows.forEach((m, ri) => {
			const meta = m as FlatRow;
			if (!scenarioMatches(String(meta[1]), scenario)) return;
			if (!selectedSectors.includes(String(meta[4]))) return;
			if (!divisions.has(String(meta[3]))) return;
			if (!selectedFuels.includes(String(meta[5]))) return;
			out.push({ meta, values: data.yIdx.map(({ i }) => data.rows[ri]?.[i]) });
		});
		return { years: data.yIdx.map((x) => x.y), rows: out };
	}, [result, selectedChart, selectedSectors, selectedStates, selectedFuels, scenario]);

	if (!result) return <div className="text-gray-400 text-sm p-4">Load data to preview table</div>;
	if (!view) return <div className="text-red-500 text-sm p-4">Unknown chart type</div>;

	const { rows, years } = view;
	const total = rows.length;
	const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const start = Math.min(page, pages - 1) * PAGE_SIZE;
	const slice = rows.slice(start, start + PAGE_SIZE);
	const cell = "px-2 py-1 border whitespace-nowrap";

	return (
		<div>
			<div className="text-xs text-gray-500 mb-2">
				{total ? `Showing rows ${start + 1}–${Math.min(start + PAGE_SIZE, total)} of ${total}` : "No rows"} ·{" "}
				{selectedChart} · {scenario}
			</div>
			<div className="overflow-x-auto">
				<table className="min-w-full text-xs border-collapse">
					<thead>
						<tr className="bg-gray-100">
							{[...META_HEADERS, ...years.map(String)].map((h) => (
								<th key={h} className={`${cell} border-gray-200 text-left font-medium text-gray-700`}>
									{h}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{slice.map((r, ri) => (
							<tr key={ri} className="hover:bg-blue-50">
								{r.meta.slice(0, 6).map((c, ci) => (
									<td key={ci} className={`${cell} border-gray-100`}>
										{String(c ?? "")}
									</td>
								))}
								{r.values.map((v, ci) => (
									<td key={ci} className={`${cell} border-gray-100`}>
										{v === "" || v === null || v === undefined ? "" : typeof v === "number" ? v.toFixed(4) : String(v)}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			<div className="flex items-center gap-2 mt-3 text-xs">
				<button
					onClick={() => setPage((p) => Math.max(0, p - 1))}
					disabled={page === 0}
					className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
				>
					Prev
				</button>
				<span className="text-gray-500">
					Page {Math.min(page, pages - 1) + 1} of {pages}
				</span>
				<button
					onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
					disabled={page >= pages - 1}
					className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
				>
					Next
				</button>
			</div>
		</div>
	);
}
