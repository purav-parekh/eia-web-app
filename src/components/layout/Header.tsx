export default function Header({ onOpenSidePanel }: { onOpenSidePanel: () => void }) {
	return (
		<header className="bg-blue-900 text-white px-6 py-4 shadow-md">
			<div className="max-w-screen-2xl mx-auto flex items-center gap-3">
				<h1 className="text-xl font-bold leading-tight">EIA Energy Price Analysis</h1>
				<div className="ml-auto flex items-center gap-4">
					<a href="https://nvlpubs.nist.gov/nistpubs/ir/2025/NIST.IR.85-3273-40.pdf" className="underline text-sm" target="_blank" rel="noreferrer">
						Energy Price Indices and Discount Factors for Life-Cycle Cost Analysis
					</a>
					<button
						onClick={onOpenSidePanel}
						className="rounded bg-blue-700 px-3 py-1.5 text-sm font-medium hover:bg-blue-600 transition-colors"
					>
						EERC
					</button>
				</div>
			</div>
		</header>
	);
}
