interface NumberInputProps {
	className?: string;
	label: string;
	value: number | null;
	onChange?: (value: number | null) => void;
	min?: number;
	max?: number;
	step?: number | string;
	suffix?: string;
	tooltip?: string;
	readOnly?: boolean;
	invalid?: boolean;
}

/** Plain number input (no scaling). Empty field => null. */
export default function NumberInput({
	className,
	label,
	value,
	onChange,
	min,
	max,
	step,
	suffix,
	tooltip,
	readOnly,
	invalid,
}: NumberInputProps) {
	return (
		<div>
			<label className={`block text-xs font-medium text-gray-600 mb-1" title=${tooltip} ${className}`}>
				{label}
				<div className="mt-1 flex items-center gap-1">
					<input
						type="number"
						value={value ?? ""}
						min={min}
						max={max}
						step={step}
						readOnly={readOnly}
						onChange={(e) => {
							const raw = e.target.value;
							const n = parseFloat(raw);
							onChange?.(raw === "" || Number.isNaN(n) ? null : n);
						}}
						className={`w-full rounded border px-2 py-1.5 text-sm font-normal focus:outline-none focus:ring-2 ${
							invalid ? "border-red-400 focus:ring-red-500" : "border-gray-300 focus:ring-blue-500"
						} ${readOnly ? "bg-gray-50" : ""}`}
					/>
					{suffix && <span className="text-sm font-normal text-gray-500 whitespace-nowrap">{suffix}</span>}
				</div>
			</label>
		</div>
	);
}
