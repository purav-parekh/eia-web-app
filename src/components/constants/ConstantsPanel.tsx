import { useState } from "react";
import { AEO_YEAR_OPTIONS, ratesForYear } from "../../constants/defaults";
import { useApp } from "../../context/AppContext";
import { activeScenarios, scenarioFullName, scenariosForYear } from "../../utils/formatters";
// import { derivedConstants } from "../../utils/formatters";
import DataSourcePanel from "../dataSource/DataSourcePanel";
import Select from "../ui/Select";

export function RateInput({
	label,
	value,
	onChange,
	tooltip,
	className,
	disabled,
}: {
	label: string;
	value: number;
	onChange: (v: number) => void;
	tooltip?: string;
	className?: string;
	disabled?: boolean;
}) {
	return (
		<div>
			<label className="block text-xs font-medium text-gray-600 mb-1" title={tooltip}>
				{label}
			</label>
			<div className={`flex items-center gap-1 ${className ?? ""}`}>
				<input
					type="number"
					step="0.01"
					min="0"
					max="20"
					value={+(value * 100).toFixed(4)}
					onChange={(e) => onChange(parseFloat(e.target.value) / 100)}
					className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
					disabled={disabled}
				/>
				<span className="text-sm text-gray-500">%</span>
			</div>
		</div>
	);
}

export default function ConstantsPanel() {
	const { state, dispatch } = useApp();
	const { constants } = state;
	const [showInfo, setShowInfo] = useState(false);

	function set(key: string, value: unknown) {
		dispatch({ type: "SET_CONSTANTS", payload: { [key]: value } });
	}

	// function toggleInflation(rate: number) {
	// 	const cur = constants.inflationRates;
	// 	const next = cur.includes(rate) ? cur.filter((r) => r !== rate) : [...cur, rate].sort();
	// 	set("inflationRates", next);
	// }

	// const { nistYear, benchmarkYear } = derivedConstants(constants.aeoYear);
	const scenarioOptions = scenariosForYear(constants.aeoYear);
	const selectedScenarios = activeScenarios(constants.aeoYear, constants.scenarios);

	return (
		<div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm space-y-4">
			<h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Constants</h2>

			<Select
				label="AEO Year"
				value={constants.aeoYear}
				options={AEO_YEAR_OPTIONS.map((y) => ({ value: y }))}
				onChange={(v) => {
					dispatch({
						type: "SET_CONSTANTS",
						payload: { aeoYear: Number(v), scenarios: activeScenarios(Number(v)), ...ratesForYear(Number(v)) },
					});
				}}
			/>

			{/* <div>
				<label className="block text-xs font-medium text-gray-600 mb-2">Reference Case</label>
				<div className="flex flex-wrap gap-2">
					<label className="flex items-center gap-1.5 cursor-pointer">
						<input
							type="text"
							value={default_scenario(state.constants.aeoYear)}
							onChange={(v) => set("scenario", v.target.value)}
							className="rounded border-gray-300 focus:ring-blue-500"
						/>
					</label>
				</div>
			</div> */}
			{/* Scenario Cases */}
			<div>
				<div className="flex items-center gap-1.5 mb-2">
					<label className="text-xs font-medium text-gray-600">Scenarios</label>
					<button
						type="button"
						onClick={() => setShowInfo(true)}
						aria-label="Scenario full names"
						title="Scenario Full Names"
						className="flex h-4 w-4 items-center justify-center rounded-full border border-gray-400 text-[10px] font-semibold italic text-gray-600 hover:bg-gray-100"
					>
						i
					</button>
				</div>
				<div className="flex flex-wrap gap-2">
					{scenarioOptions.map((scenario) => (
						<label key={scenario} className={`flex items-center gap-1.5 ${"cursor-pointer"}`}>
							<input
								type="checkbox"
								checked={selectedScenarios.includes(scenario)}
								onChange={(e) =>
									set(
										"scenarios",
										e.target.checked
											? [...selectedScenarios, scenario]
											: selectedScenarios.filter((s) => s !== scenario),
									)
								}
								className="border-gray-300 text-blue-600 focus:ring-blue-500"
							/>
							<span className="text-sm text-gray-700">{scenario}</span>
						</label>
					))}
				</div>
			</div>

			{/* Discount rates */}
			<div className="grid grid-cols-2 gap-3">
				<RateInput
					label="DOE Rate"
					value={constants.doe}
					onChange={(v) => set("doe", v)}
					tooltip="DOE Discount Rate (DiscountRateMemo)"
					disabled={true}
				/>
				<RateInput
					label="Inflation Rate"
					value={constants.inf}
					onChange={(v) => set("inf", v)}
					tooltip="Implied long-term inflation rate"
				/>
				<RateInput
					label="OMB Short Term Rate"
					value={constants.st}
					onChange={(v) => set("st", v)}
					tooltip="OMB Short-term rate (years ≤10)"
					disabled={true}
				/>
				<RateInput
					label="OMB Long Term Rate"
					value={constants.lt}
					onChange={(v) => set("lt", v)}
					tooltip="OMB Long-term rate (years >10)"
					disabled={true}
				/>
			</div>

			<DataSourcePanel />

			{showInfo && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
					onClick={() => setShowInfo(false)}
				>
					<div
						role="dialog"
						aria-modal="true"
						className="w-full max-w-md rounded-lg bg-white p-4 shadow-xl"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="mb-3 flex items-center justify-between">
							<h3 className="text-sm font-semibold text-gray-800">Scenarios ({constants.aeoYear})</h3>
							<button
								type="button"
								onClick={() => setShowInfo(false)}
								aria-label="Close"
								className="text-gray-500 hover:text-gray-800"
							>
								✕
							</button>
						</div>
						<ul className="space-y-1.5 text-sm text-gray-700">
							{scenarioOptions.map((s) => (
								<li key={s} className="flex gap-2">
									<code className="w-24 shrink-0 font-mono text-xs text-gray-900">{s}</code>
									<span>{scenarioFullName(s)}</span>
								</li>
							))}
						</ul>
					</div>
				</div>
			)}
		</div>
	);
}
