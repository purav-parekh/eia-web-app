export default function Header() {
	return (
		<header className="bg-blue-900 text-white px-6 py-4 shadow-md">
			<div className="max-w-screen-2xl mx-auto flex items-center gap-3">
				<h1 className="text-xl font-bold leading-tight">EIA Energy Price Analysis</h1>
				<div className="ml-auto">
					<a href="https://nvlpubs.nist.gov/nistpubs/ir/2024/NIST.IR.85-3273-39.pdf" className="src" target="_blank">
						Energy Price Indices and Discount Factors for Life-Cycle Cost Analysis
					</a>
				</div>
			</div>
		</header>
	);
}
