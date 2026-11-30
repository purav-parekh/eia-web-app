export interface SelectOption {
	className?: string;
	value: string | number;
	label?: string;
	disabled?: boolean;
}

interface SelectProps {
	className?: string;
	label: string;
	value: string | number | undefined;
	onChange: (value: string) => void;
	options: SelectOption[];
	placeholder?: string;
}

export default function Select({ className, label, value, onChange, options, placeholder }: SelectProps) {
	return (
		<div>
			<label className={`block text-xs font-medium text-gray-600 mb-1 ${className}`}>
				{label}
				<select
					value={value ?? ""}
					onChange={(e) => onChange(e.target.value)}
					className="mt-1 w-full rounded border border-gray-300 px-2 py-1.5 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-blue-500"
				>
					{placeholder !== undefined && <option value="">{placeholder}</option>}
					{options.map((o) => (
						<option key={o.value} value={o.value} disabled={o.disabled}>
							{o.label ?? o.value}
						</option>
					))}
				</select>
			</label>
		</div>
	);
}
