import { useApp } from "../../context/AppContext";

export default function StaleYearWarning() {
	const { state } = useApp();
	const { fetchedYear, constants } = state;
	if (fetchedYear == null || fetchedYear === constants.aeoYear) return null;

	return (
		<div role="alert" className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
			Showing data for AEO {fetchedYear}. Selected year is {constants.aeoYear} &mdash; fetch to update.
		</div>
	);
}
