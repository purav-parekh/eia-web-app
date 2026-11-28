import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useApp } from "../../context/AppContext";
import { STATE_TO_DIVISION } from "../../constants/mappings";
import type { FlatRow } from "../../types";
import { scenarioMatches } from "../../utils/formatters";

const COLORS = [
	"#2563eb",
	"#dc2626",
	"#16a34a",
	"#d97706",
	"#7c3aed",
	"#0891b2",
	"#be185d",
	"#65a30d",
	"#b45309",
	"#1d4ed8",
	"#15803d",
	"#9333ea",
	"#0369a1",
	"#c2410c",
	"#047857",
	"#6d28d9",
];

export function getDataForChart(
	chartName: string,
	result: ReturnType<typeof import("../../engine/pipeline").runPipeline>,
	allYears: number[],
	apiYears: number[],
) {
	const apiSet = new Set(apiYears);

	if (chartName === "Energy Prices (Original)") {
		const rows = result.energyPricesOrigRows.map((r) => r.slice(6) as (number | string | null | undefined)[]);
		const years = allYears.filter((y) => apiSet.has(y));
		const yIdx = allYears.map((y, i) => ({ y, i })).filter((x) => apiSet.has(x.y));
		return { rows, years, metaRows: result.energyPricesOrigRows, yIdx };
	}
	if (chartName === "Energy Price Indices") {
		const rows = result.energyIndicesRows.map((r) => r.slice(6) as (number | string | null | undefined)[]);
		const yIdx = allYears.map((y, i) => ({ y, i })).filter((x) => apiSet.has(x.y));
		return { rows, years: apiYears, metaRows: result.energyIndicesRows, yIdx };
	}
	if (chartName === "Escalation Rates") {
		const rows = result.escalationRatesRows.map((r) => r.slice(6) as (number | string | null | undefined)[]);
		const yIdx = allYears.map((y, i) => ({ y, i })).filter((x) => apiSet.has(x.y));
		return { rows, years: apiYears, metaRows: result.escalationRatesRows, yIdx };
	}
	if (chartName === "UPV DOE") {
		// UPV rows index from allYears[1] (benchmark year excluded)
		const upvYears = allYears.slice(1).filter((y) => apiSet.has(y));
		const upvIdx = allYears
			.slice(1)
			.map((y, i) => ({ y, i }))
			.filter((x) => apiSet.has(x.y));
		return { rows: result.upvDoe, years: upvYears, metaRows: result.energyIndicesRows, yIdx: upvIdx };
	}
	if (chartName === "UPV OMB") {
		const upvYears = allYears.slice(1).filter((y) => apiSet.has(y));
		const upvIdx = allYears
			.slice(1)
			.map((y, i) => ({ y, i }))
			.filter((x) => apiSet.has(x.y));
		return { rows: result.upvOmb, years: upvYears, metaRows: result.energyIndicesRows, yIdx: upvIdx };
	}
	// Nominal Indices
	const rateStr = chartName.match(/\((\d+(?:\.\d+)?)%\)/)?.[1];
	if (rateStr) {
		const rate = parseFloat(rateStr) / 100;
		const rows = result.nominalTables[rate] ?? [];
		const yIdx = allYears.map((y, i) => ({ y, i })).filter((x) => apiSet.has(x.y));
		return { rows, years: apiYears, metaRows: result.energyIndicesRows, yIdx };
	}
	return null;
}

export default function ChartPanel({ scenario }: { scenario: string }) {
	const { state } = useApp();
	const { pipelineResult, selectedChart, selectedSectors, selectedStates, selectedFuels } = state;
	const selectedDivisions = new Set(selectedStates.map(s => STATE_TO_DIVISION[s] ?? s));

	if (!pipelineResult) {
		return <div className="flex items-center justify-center h-64 text-gray-400 text-sm">Load data to see charts</div>;
	}

	const chartData = getDataForChart(selectedChart, pipelineResult, pipelineResult.allYears, pipelineResult.apiYears);

	if (!chartData) return <div className="text-red-500 text-sm p-4">Unknown chart type</div>;

	const { rows, years, metaRows, yIdx } = chartData;

	// Group by (sector, division, fuel)
	interface Group {
		key: string;
		values: number[];
	}
	const groups = new Map<string, Group>();

	for (let ri = 0; ri < metaRows.length; ri++) {
		const row = metaRows[ri] as FlatRow;
		if (!scenarioMatches(String(row[1]), scenario)) continue;
		const division = String(row[3]);
		const sector = String(row[4]);
		const fuel = String(row[5]);

		if (!selectedSectors.includes(sector)) continue;
		if (!selectedDivisions.has(division)) continue;
		if (!selectedFuels.includes(fuel)) continue;

		const gKey = `${sector} | ${division} | ${fuel}`;
		const values = yIdx.map(({ i }) => {
			const v = rows[ri]?.[i];
			return v !== "" && v !== null && v !== undefined ? Number(v) : NaN;
		});

		if (!groups.has(gKey)) {
			groups.set(gKey, { key: gKey, values });
		} else {
			const existing = groups.get(gKey)!;
			existing.values = existing.values.map((ev, vi) =>
				isNaN(ev) ? values[vi] : isNaN(values[vi]) ? ev : ev + values[vi],
			);
		}
	}

	if (groups.size === 0) {
		return (
			<div className="flex items-center justify-center h-64 text-gray-400 text-sm">
				No data for the selected filters
			</div>
		);
	}

	// Build recharts data array: [{year: "2025", "key1": val, "key2": val, ...}]
	const chartDataArr = years.map((y, yi) => {
		const point: Record<string, string | number> = { year: String(y) };
		for (const [gKey, grp] of groups) {
			const v = grp.values[yi];
			if (!isNaN(v)) point[gKey] = Math.round(v * 10000) / 10000;
		}
		return point;
	});

	const groupKeys = [...groups.keys()];

	const yAxisLabel = selectedChart === "Energy Prices (Original)" ? "$/MMBtu" : null;

	return (
		<div>
			<div className="mb-2 text-xs text-gray-500">
				{groupKeys.length} line{groupKeys.length !== 1 ? "s" : ""} · {years.length} data points each
				{yAxisLabel && <span className="ml-2">({yAxisLabel})</span>}
			</div>
			<ResponsiveContainer width="100%" height={340}>
				<LineChart data={chartDataArr} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
					<CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
					<XAxis dataKey="year" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
					<YAxis
						tick={{ fontSize: 11 }}
						width={44}
						domain={["auto", "auto"]}
						label={
							yAxisLabel
								? { value: yAxisLabel, angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#6b7280" } }
								: undefined
						}
					/>
					<Tooltip
						formatter={(v) => [typeof v === "number" ? v.toFixed(4) : v, ""]}
						labelFormatter={(l) => `Year: ${l}`}
						contentStyle={{ fontSize: 12 }}
					/>
					<Legend wrapperStyle={{ fontSize: 11 }} />
					{groupKeys.map((gKey, i) => (
						<Line
							key={gKey}
							type="monotone"
							dataKey={gKey}
							stroke={COLORS[i % COLORS.length]}
							dot={{ r: 2 }}
							activeDot={{ r: 4 }}
							strokeWidth={2}
							connectNulls={false}
						/>
					))}
				</LineChart>
			</ResponsiveContainer>
		</div>
	);
}
