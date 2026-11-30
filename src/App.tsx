import "../public/nist-header-footer/nist-combined.css";
import "../public/nist-header-footer/nist-header-footer-v-2.0.js";
import ConstantsPanel from "./components/constants/ConstantsPanel";
// import DataSourcePanel from "./components/dataSource/DataSourcePanel";
import DownloadPanel from "./components/download/DownloadPanel";
import Disclaimer from "./components/layout/Disclaimer";
import EERCPanel from "./components/layout/EERCPanel.js";
import Header from "./components/layout/Header";
import StatusBar from "./components/layout/StatusBar";
import ResultsTabs from "./components/results/ResultsTabs";
import { AppProvider } from "./context/AppContext";

function App() {
	return (
		<AppProvider>
			<div className="min-h-screen bg-slate-50 flex flex-col">
				<Header />
				<main className="flex-1 p-4 w-full">
					<div className="grid grid-cols-1 lg:grid-cols-[minmax(240px,20%)_minmax(0,1fr)_minmax(340px,20%)] items-start gap-4">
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
						{/* EERC panel */}
						<EERCPanel />
					</div>
				</main>
				<Disclaimer />
			</div>
		</AppProvider>
	);
}

export default App;
