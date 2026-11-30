import { useState } from "react";
import { useApp } from "../../context/AppContext";
import ChartFilters from "./ChartFilters";
import ChartPanel from "./ChartPanel";
import DataTable from "./DataTable";
import StaleYearWarning from "./StaleYearWarning";

const TABS = ["Charts", "Data Table"] as const;

export default function ResultsTabs() {
	const [tab, setTab] = useState<(typeof TABS)[number]>("Charts");
	const { state } = useApp();
	// tabs follow scenarios with loaded data, not the live checkbox selection
	const scenarios = state.appliedScenarios;
	const [pickedTab, setSelectedScenarioTab] = useState<string>("");
	const selectedScenarioTab = scenarios.includes(pickedTab) ? pickedTab : scenarios[0];

	return (
		<div className="rounded-lg border border-gray-200 bg-white shadow-sm">
			<StaleYearWarning />
			{/* <div className="flex border-b border-gray-200"> */}
			{/* Scenario tabs */}
			<div className="flex border-b border-gray-200">
				{scenarios.map((scenario: string) => (
					<button
						key={scenario}
						type="button"
						onClick={() => setSelectedScenarioTab(scenario)}
						className={`px-5 py-3 text-sm font-medium transition-colors ${
							selectedScenarioTab === scenario
								? "border-b-2 border-blue-600 bg-white text-blue-700"
								: "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
						}`}
					>
						{scenario}
					</button>
				))}
			</div>

			{/* Subtabs under the selected scenario */}
			<div className="flex border-b border-gray-200">
				{TABS.map((t) => (
					<button
						key={t}
						type="button"
						onClick={() => setTab(t)}
						className={`px-5 py-3 text-sm font-medium transition-colors ${
							tab === t
								? "border-b-2 border-blue-600 bg-white text-blue-700"
								: "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
						}`}
					>
						{t}
					</button>
				))}
			</div>

			{!selectedScenarioTab && (
				<div className="p-4 text-sm text-gray-400">Fetch data to see scenarios</div>
			)}
			{selectedScenarioTab && (
			<div className="p-4">
				{tab === "Charts" && (
					<div className="space-y-4">
						<ChartFilters />
						<ChartPanel scenario={selectedScenarioTab} />
					</div>
				)}
				{tab === "Data Table" && <DataTable scenario={selectedScenarioTab} />}
			</div>
			)}
		</div>
	);
}
