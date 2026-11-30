import { useEffect, useMemo, useState } from "react";
import { DEFAULT_CONSTANTS, ratesForYear } from "../../constants/defaults";
import { useApp } from "../../context/AppContext";
import { computeEerc } from "../../eerc/calc";
import { EERC_SECTORS, EERC_STATES, MAX_TERM, MIN_TERM } from "../../eerc/data";
import { FUELS, type FuelKey } from "../../eerc/types";
import { RateInput } from "../constants/ConstantsPanel";
import Card from "../ui/Card";
import NumberInput from "../ui/NumberInput";
import Select from "../ui/Select";

interface FormState {
	dataYear: number;
	sector: string;
	state: string;
	shares: Record<FuelKey, number | null>;
	contractStart: number;
	term: number | null;
}

const INITIAL: FormState = {
	dataYear: 2025,
	sector: "",
	state: "",
	shares: {
		Coal: 0,
		"Distillate Oil": 0,
		Electricity: 0,
		"Natural Gas": 0,
		"Residual Oil": 0,
	},
	contractStart: DEFAULT_CONSTANTS.aeoYear,
	term: 10,
};

const fmt = (n: number) => `${n.toFixed(2)}%`;

export default function EERCPanel() {
	const { state } = useApp();
	const [form, setForm] = useState<FormState>(() => ({
		...INITIAL,
		contractStart: state.constants?.aeoYear ?? DEFAULT_CONSTANTS.aeoYear,
	}));
	const patch = (p: Partial<FormState>) => setForm((f) => ({ ...f, ...p }));

	// EERC keeps its own inflation (fraction). Seeded from constants.inf on mount and re-synced when the AEO year
	// changes; EERC edits never write back to the Constants panel.
	const [inf, setInf] = useState<number>(state.constants.inf);
	const constantsInf = state.constants.inf;
	// biome-ignore lint/correctness/useExhaustiveDependencies: sync only on year change, not on every CP inf edit
	useEffect(() => {
		setInf(constantsInf);
	}, [state.constants.aeoYear]);
	const inflationPct = Number.isFinite(inf) ? inf * 100 : null;

	const isIndustrial = form.sector === "Industrial";
	const fuels = FUELS.filter((f) => f !== "Coal" || isIndustrial);
	const total = fuels.reduce((sum, f) => sum + (form.shares[f] ?? 0), 0);
	const totalOk = Math.abs(total - 100) < 1e-9;
	const termOk = form.term !== null && Number.isInteger(form.term) && form.term >= MIN_TERM && form.term <= MAX_TERM;
	const aeoYear = state.constants?.aeoYear;
	const CONTRACT_START_YEARS = [aeoYear, aeoYear + 1, aeoYear + 2, aeoYear + 3];

	const result = useMemo(() => {
		if (!termOk) return null;
		const shares = Object.fromEntries(FUELS.map((f) => [f, form.shares[f] ?? 0])) as Record<FuelKey, number>;
		return computeEerc({
			dataYear: form.dataYear,
			sector: form.sector,
			state: form.state,
			shares,
			contractStart: form.contractStart,
			term: form.term!,
			inflation: inflationPct,
		});
	}, [form, termOk, inflationPct]);

	function setSector(sector: string) {
		// Coal only applies to Industrial
		patch({
			sector,
			shares: sector === "Industrial" ? form.shares : { ...form.shares, Coal: 0 },
		});
	}

	return (
		<aside
			aria-label="NIST Energy Escalation Rate Calculator"
			className="bg-gray-50 shadow rounded flex flex-col lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)]"
		>
			<div className="p-4 pt-2 pb-1">
				<h2 className="text-lg font-semibold">
					EERC <span className="text-xs text-gray-500">(NIST Energy Escalation Rate Calculator)</span>
				</h2>
			</div>

			<div className="flex-1 overflow-y-auto overscroll-contain p-4 pt-1 space-y-4">
				<Card title="Data & Fuel Rate Information">
					<div className="grid grid-cols-2 gap-2">
						{/* <Select
							label="Data Release Year"
							value={form.dataYear}
							options={YEAR_OPTIONS}
							onChange={(v) =>
								patch({
									dataYear: Number(v),
									inflation: defaultInflation(Number(v)),
								})
							}
						/> */}
						<Select
							label="Sector"
							value={form.sector}
							placeholder="None Selected"
							options={EERC_SECTORS.map((s) => ({ value: s }))}
							onChange={setSector}
						/>
						<Select
							label="State"
							value={form.state}
							placeholder="None Selected"
							options={EERC_STATES.map((s) => ({ value: s }))}
							onChange={(state) => patch({ state })}
						/>
					</div>
				</Card>

				<Card title="Percent of Energy Cost Savings">
					<div className="grid grid-cols-3 gap-3">
						{fuels.map((fuel) => (
							<NumberInput
								key={fuel}
								label={fuel}
								value={form.shares[fuel]}
								min={0}
								max={100}
								step={1}
								suffix="%"
								onChange={(v) => patch({ shares: { ...form.shares, [fuel]: v } })}
							/>
						))}
					</div>
					<div className="grid grid-cols-2 gap-2 place-items-center">
						<NumberInput label="Total" value={total} readOnly suffix="%" invalid={!totalOk} />
						{!totalOk && <p className="text-xs text-red-600 align-middle">The total must equal 100.</p>}
					</div>
				</Card>

				<Card title="Contract Term">
					<div className="grid grid-cols-2 gap-2">
						<Select
							label="Contract Start Date"
							value={form.contractStart}
							options={CONTRACT_START_YEARS.map((y) => ({ value: y }))}
							onChange={(v) => patch({ contractStart: Number(v) })}
						/>

						<NumberInput
							label="Duration"
							value={form.term}
							min={MIN_TERM}
							max={MAX_TERM}
							step={1}
							suffix="years"
							invalid={!termOk}
							onChange={(term) => patch({ term })}
						/>
						{!termOk && (
							<p className="text-xs text-red-600">
								Duration must be a whole number from {MIN_TERM} to {MAX_TERM}.
							</p>
						)}
					</div>
				</Card>

				<Card title="Annual Inflation Rate">
					<div className="grid grid-cols-2 gap-2 place-items-center">
						<RateInput
							label="Inflation Rate"
							value={inf}
							onChange={setInf}
							tooltip="Implied long-term inflation rate (initialized from Constants panel; edits here do not change it)"
						/>
						<button
							type="button"
							onClick={() => {
								const d = ratesForYear(aeoYear);
								if (d) setInf(d.inf);
							}}
							className="text-xs text-blue-600 hover:underline"
						>
							Reset to default ({((ratesForYear(aeoYear)?.inf ?? inf) * 100).toFixed(1)}%)
						</button>
					</div>
				</Card>

				<Card title="Escalation Rates">
					{result ? (
						<div className="grid grid-cols-2 gap-3 text-center">
							<div>
								<div className="text-xs text-gray-600">Real Rate</div>
								<div className="text-2xl font-semibold text-gray-900">{fmt(result.real)}</div>
							</div>
							<div>
								<div className="text-xs text-gray-600">Nominal Rate</div>
								<div className="text-2xl font-semibold text-gray-900">{fmt(result.nominal)}</div>
							</div>
						</div>
					) : (
						<p className="text-sm text-gray-500">
							Select a sector and state, make the fuel percentages total 100, and enter a valid duration to see the
							rates.
						</p>
					)}
				</Card>
			</div>
		</aside>
	);
}
