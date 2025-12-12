import React from "react";
import { toast } from "react-toastify";

import t from "../../../libs/translate/function";
import { parseCommunicationAddress } from "../../../utils/modbusDataTypeUtils";

// returns whether compatibleDataTypes list allows dataType
function isDataTypeCompatible(compatibleDataTypes, dataType) {
	// list empty -> allow all
	if (!dataType) return true;

	// x.yyy format
	const x = Number(dataType.split(".")[0]);

	// see if any member of list allows dataType
	for (const cdt of compatibleDataTypes) {
		if (cdt.startsWith("DPT")) {
			// DPTx allows x.yyy (e.g. DPT1 allow 1.yyy)
			const dptNnumber = Number(cdt.substring("DPT".length));
			if (x === dptNnumber) return true;
		} else {
			// maybe datatype is hard coded? If so, see if it is the same
			if (dataType === cdt) return true;
		}
	}
	return false;
}

async function objectColumns(props) {
	const infoMatch = [
		await t("No"),
		await t("Equal"),
		await t("Greather than"),
		await t("Lower than"),
	];

	// Check if protocol is Modbus TCP
	const isModbusTCP = props.currentProtocol?.name === "Modbus TCP";

	const columns = [
		{
			accessorKey: "index",
			id: "no",
			header: await t("No"),
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "name",
			header: await t("Name"),
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "log",
			header: await t("Log"),
			footer: (props) => props.column.id,
			cell: (info) => {
				const data = info.getValue();
				return data ? (
					<i className="fa-light fa-square-check"></i>
				) : (
					<i className="fa-light fa-square"></i>
				);
			},
		},
		{
			accessorKey: "notif",
			header: await t("Notif"),
			footer: (props) => props.column.id,
			cell: (info) => {
				const value = info.getValue();
				let notifType;

				// Handle different notif formats
				if (typeof value === 'string' && value.startsWith('{')) {
					// JSON format
					try {
						const notifObj = JSON.parse(value);
						notifType = notifObj.type;
					} catch (err) {
						console.error('Error parsing notification JSON', err);
						return value; // Return raw value in case of error
					}
				} else {
					// Simple format (string or number)
					notifType = typeof value === 'string' ? parseInt(value, 10) : value;
				}

				// Convert to integer and ensure it's a valid index
				const index = Number.isInteger(notifType) ? notifType : 0;

				// Return the matching display text if available
				if (index >= 0 && index < infoMatch.length) {
					return infoMatch[index];
				}

				// Fallback to original value
				return value ?? "";
			},
		},
		// HIDDEN: Notif value column - removed to give more space to address selection
		// {
		// 	accessorKey: "notif_value",
		// 	header: await t("Notif value"),
		// 	footer: (props) => props.column.id,
		// 	cell: (info) => {
		// 		const data = info.getValue();
		// 		return data?.value || data || "";
		// 	},
		// },
	];

	// HIDDEN: Type column - removed to give more space to address selection
	// Only add "Type" column if NOT Modbus TCP
	// if (!isModbusTCP) {
	// 	columns.push({
	// 		accessorKey: "data_type",
	// 		header: await t("Type"),
	// 		footer: (props) => props.column.id,
	// 	});
	// }

	// Add Address column (now clickable, no separate action column)
	columns.push({
		accessorKey: "knx_address",
		header: await t("Address"),
		accessorFn: (row) => row,
		footer: (props) => props.column.id,
		cell: (info) => {
			const row = info.getValue();
			const isKNX = props.currentProtocol?.name === "KNX";
			const isHomeAssistant = props.currentProtocol?.name === "HOME ASSISTANT";

			// For Modbus TCP, parse and display only the register address
			let displayAddress = row.knx_address;
			if (isModbusTCP && row.knx_address) {
				const parsed = parseCommunicationAddress(row.knx_address);
				// Show only the register address, not the protocol ID
				displayAddress = parsed.registerAddress !== '' ? String(parsed.registerAddress) : row.knx_address;
			}

			return (
				<div
					onDrop={() => {
						// Check if this is a Home Assistant entity
						if (isHomeAssistant && props.draggedNode?.data?.entity_id) {
							// Home Assistant entity dropped
							const entityId = props.draggedNode.data.entity_id;

							// For Home Assistant, just set the entity_id in the address field
							const newRow = {
								...row,
								knx_address: entityId,
							};

							// Save the row with the entity_id
							props.onSaveWidgetObject(newRow, false);
							return;
						}

						// KNX handling (existing logic)
						if (isKNX) {
							const formattedAddress = props.draggedNode?.data?.depthTag;
							const formattedDPTs = props.draggedNode?.data?.formattedDPTs;

							// is DPTs compatible with row?
							if (
								!isDataTypeCompatible(row.compatible_data_types, formattedDPTs)
								&& !(row.data_type === formattedDPTs)
							) {
								toast.error("Incompatible datatype");
								return;
							}

							// no formatted address -> invalid node
							if (!formattedAddress) {
								toast.error("Invalid group address");
								return;
							}

							(async () => {
								// row with updated values
								const newRow = {
									...row,
									knx_address: formattedAddress,
								};

								// fetch json file used to fill widget object
								const wDataTypes = await fetch(
									"/api/v1/jsonFile/widget-data-type",
								).then((r) => r.json());

								// find current data type to fetch data from
								const currentDT = wDataTypes[
									"DPT" + formattedDPTs?.split(".")?.[0]
								]?.find((dpt) => dpt.value === formattedDPTs);
								// extract needed data
								const digits = currentDT?.decimals;
								const units = currentDT?.units;

								// if units -> add field
								if (!(!units && units !== 0)) {
									newRow["units"] = units;
								}

								// if digits -> add field
								if (!(!digits && digits !== 0)) {
									newRow["digits"] = digits;
								}

								// if formattedDPTS -> add field
								delete newRow["data_type"];
								if (formattedDPTs) {
									newRow["data_type"] = formattedDPTs ?? "";
								}

								// save new row
								props.onSaveWidgetObject(newRow, false);
							})();
						}
					}}
					className={
						"p-2 " +
						(props.draggedNode &&
							"border text-center rounded border-primary text-primary")
					}
					onDragOver={(e) => {
						e.preventDefault();
						e.stopPropagation();
					}}
				>
					{props.draggedNode ? "Drop" : displayAddress}
				</div>
			);
		},
	});

	// REMOVED: Action column - rows are now clickable to edit
	// The entire row click handler is managed in the ReactTable component

	return columns;
}

export default objectColumns;
