import { useEffect, useMemo, useState } from "react";
import { computeEerc } from "../../eerc/calc";
import {
	CONTRACT_START_YEARS,
	DEFAULT_INFLATION,
	EERC_RELEASE_YEARS,
	EERC_SECTORS,
	EERC_STATES,
	ENCOST_DATASETS,
	FALLBACK_INFLATION,
	MAX_TERM,
	MIN_TERM,
} from "../../eerc/data";
import { FUELS, type FuelKey } from "../../eerc/types";
import Card from "../ui/Card";
import NumberInput from "../ui/NumberInput";
import Select from "../ui/Select";

interface SidePanelProps {
	open: boolean;
	onClose: () => void;
}

interface FormState {
	dataYear: number;
	sector: string;
	state: string;
	shares: Record<FuelKey, number | null>;
	contractStart: number;
	term: number | null;
	inflation: number | null;
}

const defaultInflation = (year: number) => DEFAULT_INFLATION[year] ?? FALLBACK_INFLATION;

const INITIAL: FormState = {
	dataYear: 2025,
	sector: "",
	state: "",
	shares: { Coal: 0, "Distillate Oil": 0, Electricity: 0, "Natural Gas": 0, "Residual Oil": 0 },
	contractStart: CONTRACT_START_YEARS[0],
	term: 10,
	inflation: defaultInflation(2025),
};

const YEAR_OPTIONS = EERC_RELEASE_YEARS.map((y) => {
	const hasData = y in ENCOST_DATASETS;
	return { value: y, label: hasData ? String(y) : `${y} (no data)`, disabled: !hasData };
});

const fmt = (n: number) => `${n.toFixed(2)}%`;

export default function SidePanel({ open, onClose }: SidePanelProps) {
	const [form, setForm] = useState<FormState>(INITIAL);
	const patch = (p: Partial<FormState>) => setForm((f) => ({ ...f, ...p }));

	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onClose]);

	// Lock page scroll while the drawer is open
	useEffect(() => {
		if (!open) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.body.style.overflow = prev;
		};
	}, [open]);

	const isIndustrial = form.sector === "Industrial";
	const fuels = FUELS.filter((f) => f !== "Coal" || isIndustrial);
	const total = fuels.reduce((sum, f) => sum + (form.shares[f] ?? 0), 0);
	const totalOk = Math.abs(total - 100) < 1e-9;
	const termOk = form.term !== null && Number.isInteger(form.term) && form.term >= MIN_TERM && form.term <= MAX_TERM;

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
			inflation: form.inflation,
		});
	}, [form, termOk]);

	function setSector(sector: string) {
		// Coal only applies to Industrial
		patch({ sector, shares: sector === "Industrial" ? form.shares : { ...form.shares, Coal: 0 } });
	}

	return (
		<>
			{open && <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />}
			<aside
				role="dialog"
				aria-label="NIST Energy Escalation Rate Calculator"
				aria-hidden={!open}
				inert={!open}
				className={`fixed top-0 right-0 h-full w-md max-w-full bg-gray-50 shadow-xl z-50 flex flex-col transform transition-transform duration-300 ${
					open ? "translate-x-0" : "translate-x-full"
				}`}
			>
				<div className="flex items-center justify-between p-4  bg-white">
					<div>
						<h2 className="text-lg font-semibold">EERC</h2>
						<p className="text-xs text-gray-500">NIST Energy Escalation Rate Calculator</p>
					</div>
					<button
						onClick={onClose}
						aria-label="Close EERC panel"
						className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
					>
						&times;
					</button>
				</div>

				<div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
					<Card title="Data & Fuel Rate Information">
						<div className="grid grid-cols-3 gap-2">
							<Select
								label="Data Release Year"
								value={form.dataYear}
								options={YEAR_OPTIONS}
								onChange={(v) => patch({ dataYear: Number(v), inflation: defaultInflation(Number(v)) })}
							/>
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
						<div className="grid grid-cols-4 gap-3">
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
						<NumberInput label="Total" value={total} readOnly suffix="%" invalid={!totalOk} />
						{!totalOk && <p className="text-xs text-red-600">The total must equal 100.</p>}
					</Card>

					<Card title="Contract Term">
						<div className="grid grid-cols-2 gap-3">
							<Select
								className="w-44"
								label="Contract Start Date"
								value={form.contractStart}
								options={CONTRACT_START_YEARS.map((y) => ({ value: y }))}
								onChange={(v) => patch({ contractStart: Number(v) })}
							/>
							<NumberInput
								className="w-44"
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
						{/* <div className="grid grid-cols-2 gap-2"> */}
						<NumberInput
							label="Inflation"
							value={form.inflation}
							step={0.1}
							suffix="%"
							onChange={(inflation) => patch({ inflation })}
						/>
						<button
							type="button"
							onClick={() => patch({ inflation: defaultInflation(form.dataYear) })}
							className="text-xs text-blue-600 hover:underline"
						>
							Reset to default ({defaultInflation(form.dataYear)}%)
						</button>
						{/* </div> */}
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
		</>
	);
}
