import type { ReactNode } from "react";

export default function Card({
	className,
	title,
	children,
}: {
	className?: string;
	title?: string;
	children: ReactNode;
}) {
	return (
		<div className={`rounded-lg border border-gray-200 bg-white p-3 shadow-sm space-y-4 ${className}`}>
			{title && <h3 className="text-sm font-semibold text-gray-800 mb-2">{title}</h3>}
			{children}
		</div>
	);
}
