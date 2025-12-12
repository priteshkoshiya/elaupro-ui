import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";

import ReportRow from "./ReportRow.js";

/**
 * All rows of report table page, after applying type filter
 */

const ReportRows = ({ typeFilter }) => {
	const { project_id } = useParams();

	// array of rows (return value)
	const [data, setData] = useState([]);
	const [reportRows, setReportRows] = useState([]);

	// fetch reports and fill rows with data
	async function fetchData() {
		const x = await fetch(`/api/v1/${project_id}/reports/`);
		const json = await x.json();

		// set data after being fetched
		setData(json);
	}

	// fetch once the data
	useEffect(() => {
		fetchData();
	}, []);

	// gewnerate rows from data and typeFilter
	useEffect(() => {
		const componentArray = data
			.filter((r) => typeFilter === "" || r.type === typeFilter)
			.map((r, index) => (
				<ReportRow refreshData={fetchData} key={index} report={r} />
			));
		setReportRows(componentArray);
	}, [data, typeFilter]);

	return <>{reportRows}</>;
};

export default ReportRows;
