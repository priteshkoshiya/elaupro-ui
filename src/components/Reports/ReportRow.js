"use strict";

import DropDown from "./DropDown.js";

const CheckBox = () => (
	<th scope="row">
		<input type="checkbox" className="form-check-input s-md" />
	</th>
);

export default function ReportRow({ refreshData, report }) {
	// converting timestamp to readable date format
	const rd = new Date(report.createdAt);
	const reportDate = `${rd.getDate()}/${rd.getMonth() + 1}/${rd.getFullYear()}`;

	return (
		<>
			<tr>
				<CheckBox />
				<td className="ph-4 fw-medium txt-color-dark-3">{report.type}</td>
				<td className="ph-4 fw-medium txt-color-dark-3">V{report.version}</td>
				<td className="ph-4 fw-medium txt-color-dark-3">{report.format}</td>
				<td className="ph-4 txt-color-dark-2">{report.note}</td>
				<td className="ph-4 fw-medium txt-color-dark-3">{reportDate}</td>
				<td>
					<DropDown report={report} refreshData={refreshData} />
				</td>
			</tr>
		</>
	);
}
