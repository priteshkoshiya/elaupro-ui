"use strict";

/**
 * This compoment will return a table generated from the
 * data fetched at the Overview page.
 */

import T from "../../libs/translate/Component";

const OverviewTable = ({ data }) => {
	// extrsct device types from data
	const inputTypes = Array.from(
		new Set(data.filter((d) => d.isInput).map((d) => d.type)),
	);
	const outputTypes = Array.from(
		new Set(data.filter((d) => !d.isInput).map((d) => d.type)),
	);

	// first row of table
	const head1 = (
		<>
			<th rowSpan="2"></th>
			{Boolean(inputTypes.length) && (
				<th colSpan={inputTypes.length}>
					<T s="INPUT DEVICES" />
				</th>
			)}
			{Boolean(outputTypes.length) && (
				<th colSpan={outputTypes.length}>
					<T s="OUTPUT DEVICES" />
				</th>
			)}
		</>
	);

	// second row of table, containing all types
	const head2 = inputTypes.concat(outputTypes).map((name, i) => (
		<th key={i}>
			<div
				style={{
					transform: "rotate(180deg)",
					writingMode: "vertical-rl",
					marginRight: "calc((100% - 1em) / 2)",
					marginLeft: "calc((100% - 1em) / 2)",
				}}
			>
				{name}
			</div>
		</th>
	));

	// organizing areas and their rooms
	const areas = new Map();
	for (const i of data) {
		if (!areas.has(i.area)) {
			areas.set(i.area, new Set());
		}
		areas.get(i.area).add(i.room);
	}

	// count how many items in data match the params - return '' if none
	function count(isInput, area, room, type) {
		const c = data.filter((d) => {
			return (
				d.area === area &&
				d.room === room &&
				d.type === type &&
				d.isInput === isInput
			);
		}).length;
		if (c === 0) return "";
		return c;
	}

	// table body
	const body = [];

	// fill table body with rows
	for (const [area, rooms] of areas) {
		// area row
		body.push(
			<tr key={area}>
				<td
					style={{
						textAlign: "left",
						fontSize: "1.2em",
						width: "250px",
						paddingLeft: "30px",
					}}
				>
					<strong>{area}</strong>
				</td>
				{head2.map((unused, index) => (
					<td key={area + index}>-</td>
				))}
			</tr>,
		);

		// row for each room of area
		for (const room of rooms) {
			body.push(
				<tr key={area + room}>
					<td
						style={{
							textAlign: "left",
							fontSize: "1.2em",
							width: "250px",
							paddingLeft: "60px",
						}}
					>
						{room}
					</td>
					{inputTypes.map((type, index) => (
						<td key={room + index + area}>{count(true, area, room, type)}</td>
					))}
					{outputTypes.map((type, index) => (
						<td key={room + index + area}>{count(false, area, room, type)}</td>
					))}
				</tr>,
			);
		}
	}

	// total of devices for each type
	const totals = [];
	for (const type of inputTypes) {
		totals.push(
			data.filter((d) => {
				return d.type === type && d.isInput === true;
			}).length,
		);
	}
	for (const type of outputTypes) {
		totals.push(
			data.filter((d) => {
				return d.type === type && d.isInput === false;
			}).length,
		);
	}

	// foot consists of the total
	const foot = (
		<>
			<tr>
				<th
					style={{
						textAlign: "left",
						fontSize: "1.2em",
						width: "250px",
						paddingLeft: "30px",
					}}
				>
					<T s="Total" />
				</th>
				{totals.map((t, index) => (
					<td
						style={{
							textAlign: "center",
							fontWeight: "bold",
						}}
						key={"foot" + index}
					>
						{t}
					</td>
				))}
			</tr>
		</>
	);

	// return table styled with bootstrap
	return (
		<>
			<div className="pb-3">
				<div className="table-responsive table-block bg-w bordered c-light">
					<table className="table table-overview">
						<thead>
							<tr>{head1}</tr>
							<tr>{head2}</tr>
						</thead>
						<tbody>{body}</tbody>
						<tfoot className="border">{foot}</tfoot>
					</table>
				</div>
			</div>
		</>
	);
};

export default OverviewTable;
