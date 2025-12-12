"use strict";

import TableRow from "./TableRow";
import { useState, useEffect } from "react";

const TableBody = ({ data, refreshData }) => {
	const [rows, setRows] = useState([]);
	useEffect(() => {
		const mappedData = data.map((d) => {
			return (
				<TableRow
					fileName={d.name}
					createdBy={d.author}
					folder={d.folder}
					createdDate={d.createdAt}
					fileId={d._id}
					key={d._id}
					refreshData={refreshData}
				/>
			);
		});
		setRows(mappedData);
	}, [data]);

	return <tbody className="vh-middle">{rows}</tbody>;
};

export default TableBody;
