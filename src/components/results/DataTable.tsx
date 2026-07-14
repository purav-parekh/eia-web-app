import { useState } from "react";
import { useApp } from "../../context/AppContext";

const PAGE_SIZE = 50;

export default function DataTable() {
	const { state } = useApp();
	const [page, setPage] = useState(0);

	const result = state.pipelineResult;
	console.log(result);
	if (!result) return <div className="text-gray-400 text-sm p-4">Load data to preview table</div>;

	const rows = result.energyIndicesRows;
	const years = result.allYears;
	const start = page * PAGE_SIZE;
	const slice = rows.slice(start, start + PAGE_SIZE);
	const total = rows.length;
	const pages = Math.ceil(total / PAGE_SIZE);

	const headers = ["Release Year", "Case", "Region", "Division", "Sector", "Fuel", ...years.map(String)];

	return (
		<div className="overflow-auto">
			<div className="text-xs text-gray-500 mb-2">
				Showing rows {start + 1}–{Math.min(start + PAGE_SIZE, total)} of {total} · Energy Price Indices sheet
			</div>
			<table className="min-w-full text-xs border-collapse">
				<thead>
					<tr className="bg-gray-100 sticky top-0">
						{headers.slice(0, 8).map((h) => (
							<th
								key={h}
								className="px-2 py-1 border border-gray-200 text-left font-medium text-gray-700 whitespace-nowrap"
							>
								{h}
							</th>
						))}
						<th className="px-2 py-1 border border-gray-200 text-gray-400">... {years.length - 2} more years</th>
					</tr>
				</thead>
				<tbody>
					{slice.map((row, ri) => (
						<tr key={ri} className="hover:bg-blue-50">
							{(row.slice(0, 8) as (string | number | null)[]).map((cell, ci) => (
								<td key={ci} className="px-2 py-1 border border-gray-100 whitespace-nowrap">
									{typeof cell === "number" ? cell.toFixed(4) : String(cell ?? "")}
								</td>
							))}
							<td className="px-2 py-1 border border-gray-100 text-gray-400 text-center">...</td>
						</tr>
					))}
				</tbody>
			</table>
			<div className="flex items-center gap-2 mt-3 text-xs">
				<button
					onClick={() => setPage((p) => Math.max(0, p - 1))}
					disabled={page === 0}
					className="px-3 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-50"
				>
					Prev
				</button>
				<span className="text-gray-500">
					Page {page + 1} of {pages}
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
