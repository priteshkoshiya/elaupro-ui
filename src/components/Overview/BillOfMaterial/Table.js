import T from "../../../libs/translate/Component";
import { useEffect, useState } from "react";

// each row of the table
function Row(rowData) {
	return (
		<tr>
			<td>{rowData.reference}</td>
			<td>{rowData.description}</td>
			<td>{rowData.qty}</td>
		</tr>
	);
}

// table of BOF
export default function Table({ projectId }) {
	const [bofData, setBofData] = useState([]);

	// fetch BOF data at backend
	useEffect(() => {
		fetch(`/api/v1/${projectId}/bof/json`)
			.then((r) => r.json())
			.then(setBofData);
	}, [projectId]);

	return (
		<table className="table">
			<thead>
				<tr>
					<th scope="col">
						<T s="REFERENCE" />
					</th>
					<th scope="col">
						<T s="DESCRIPTION" />
					</th>
					<th scope="col">
						<T s="QTY" />
					</th>
				</tr>
			</thead>
			<tbody className="vh-middle">{bofData.map(Row)}</tbody>
		</table>
	);
}
