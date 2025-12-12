"use strict";

import TableRow from "./TableRow";
import { useState, useEffect } from "react";

const TableBody = ({ data, refreshData }) => {
	const [rows, setRows] = useState([]);
	useEffect(() => {
		const mappedData = data.map((d) => (
			<TableRow rowData={d} key={d.id} refreshData={refreshData} />
		));
		setRows(mappedData);
	}, [data]);

	return <tbody className="vh-middle">{rows}</tbody>;
};

export default TableBody;
