import { useState } from "react";
import "../public/nist-header-footer/nist-combined.css";
import "../public/nist-header-footer/nist-header-footer-v-2.0.js";
import ConstantsPanel from "./components/constants/ConstantsPanel";
// import DataSourcePanel from "./components/dataSource/DataSourcePanel";
import DownloadPanel from "./components/download/DownloadPanel";
import Disclaimer from "./components/layout/Disclaimer";
import Header from "./components/layout/Header";
import SidePanel from "./components/layout/SidePanel";
import StatusBar from "./components/layout/StatusBar";
import ResultsTabs from "./components/results/ResultsTabs";
import { AppProvider } from "./context/AppContext";

function App() {
	const [sidePanelOpen, setSidePanelOpen] = useState(false);

	return (
		<AppProvider>
			<div className="min-h-screen bg-slate-50 flex flex-col">
				<Header onOpenSidePanel={() => setSidePanelOpen(true)} />
				<main className="flex-1 p-4 max-w-screen-2xl mx-auto w-full">
					<div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4">
						{/* Left sidebar */}
						<div className="space-y-4">
							{/* <DataSourcePanel /> */}
							<ConstantsPanel />
							<DownloadPanel />
						</div>

						{/* Main content */}
						<div className="space-y-4">
							<StatusBar />
							<ResultsTabs />
						</div>
					</div>
				</main>
				<Disclaimer />
				<SidePanel open={sidePanelOpen} onClose={() => setSidePanelOpen(false)} />
			</div>
		</AppProvider>
	);
}

export default App;
