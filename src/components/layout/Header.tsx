export default function Header() {
	return (
		<header className="bg-blue-900 text-white px-6 py-4 shadow-md">
			<div className="flex items-center gap-3">
				<h1 className="text-xl font-bold leading-tight">EIA Energy Price Analysis</h1>
				<div className="ml-auto flex items-center gap-4">
					<a
						href="https://nvlpubs.nist.gov/nistpubs/ir/2025/NIST.IR.85-3273-40.pdf"
						className="text-sm font-bold"
						target="_blank"
						rel="noreferrer"
					>
						Energy Price Indices and Discount Factors for Life-Cycle Cost Analysis
					</a>
					<a href="https://blcc.nist.gov" className="font-bold text-sm" target="_blank" rel="noreferrer">
						BLCC
					</a>
					<a href="https://blcc.nist.gov" className="font-bold text-sm" target="_blank" rel="noreferrer">
						Annual Supplement
					</a>
				</div>
			</div>
		</header>
	);
}
