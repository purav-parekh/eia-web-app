import { AEO_YEAR_OPTIONS } from "../../constants/defaults";
import { useApp } from "../../context/AppContext";
import { default_scenario } from "../../engine/fetch";
import { derivedConstants } from "../../utils/formatters";

const INFLATION_OPTIONS = [0.02, 0.03, 0.04, 0.05];

function RateInput({
	label,
	value,
	onChange,
	tooltip,
}: {
	label: string;
	value: number;
	onChange: (v: number) => void;
	tooltip?: string;
}) {
	return (
		<div>
			<label className="block text-xs font-medium text-gray-600 mb-1" title={tooltip}>
				{label}
			</label>
			<div className="flex items-center gap-1">
				<input
					type="number"
					step="0.01"
					min="0"
					max="20"
					value={+(value * 100).toFixed(4)}
					onChange={(e) => onChange(parseFloat(e.target.value) / 100)}
					className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
				/>
				<span className="text-sm text-gray-500">%</span>
			</div>
		</div>
	);
}

export default function ConstantsPanel() {
	const { state, dispatch } = useApp();
	const { constants } = state;

	function set(key: string, value: unknown) {
		dispatch({ type: "SET_CONSTANTS", payload: { [key]: value } });
	}

	function toggleInflation(rate: number) {
		const cur = constants.inflationRates;
		const next = cur.includes(rate) ? cur.filter((r) => r !== rate) : [...cur, rate].sort();
		set("inflationRates", next);
	}

	const { nistYear, benchmarkYear } = derivedConstants(constants.aeoYear);

	return (
		<div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm space-y-4">
			<h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Constants</h2>

			{/* AEO Year */}
			<div>
				<label className="block text-xs font-medium text-gray-600 mb-1">AEO Year</label>
				<select
					value={constants.aeoYear}
					onChange={(e) => {
						set("aeoYear", Number(e.target.value));
						set("scenario", default_scenario(Number(e.target.value)));
						console.log(default_scenario(Number(e.target.value)));
					}}
					className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
				>
					{AEO_YEAR_OPTIONS.map((y) => (
						<option key={y} value={y}>
							{y}
						</option>
					))}
				</select>

				<p className="text-xs text-gray-400 mt-1">
					NIST Year: {nistYear} · Benchmark Year: {benchmarkYear} {/*Scenario: {scenario}*/}
				</p>
			</div>

			<div>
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
			</div>

			{/* Discount rates */}
			<div className="grid grid-cols-2 gap-3">
				<RateInput
					label="DOE Rate"
					value={constants.doe}
					onChange={(v) => set("doe", v)}
					tooltip="DOE Discount Rate (DiscountRateMemo)"
				/>
				<RateInput
					label="OMB Short Term"
					value={constants.st}
					onChange={(v) => set("st", v)}
					tooltip="OMB Short-term rate (years ≤10)"
				/>
				<RateInput
					label="OMB Long Term"
					value={constants.lt}
					onChange={(v) => set("lt", v)}
					tooltip="OMB Long-term rate (years >10)"
				/>
				<RateInput
					label="Inflation Rate"
					value={constants.inf}
					onChange={(v) => set("inf", v)}
					tooltip="Implied long-term inflation rate"
				/>
			</div>

			{/* Inflation rates for nominal indices */}
			<div>
				<label className="block text-xs font-medium text-gray-600 mb-2">Nominal Indices Inflation Rates</label>
				<div className="flex flex-wrap gap-2">
					{INFLATION_OPTIONS.map((r) => (
						<label key={r} className="flex items-center gap-1.5 cursor-pointer">
							<input
								type="checkbox"
								checked={constants.inflationRates.includes(r)}
								onChange={() => toggleInflation(r)}
								className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
							/>
							<span className="text-sm text-gray-700">{r * 100}%</span>
						</label>
					))}
				</div>
			</div>
		</div>
	);
}
