import React from "react";
import { EditableCell } from "../ReactTable";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import DeleteButton from "../common/Buttons/DeleteButton";

export const panelOutputsColumns = async (props) => [
	{
		accessorFn: (row) => ({ _id: row._id, channel: row.name }),
		id: "channel",
		header: "Channel",
		footer: (props) => props.column.id,
		cell: (info) => {
			const { channel = "" } = info.getValue();
			return (
				<span className="fw-bold txt-color-dark-2">
					<T s="Channel" /> {channel}
				</span>
			);
		},
	},
	{
		accessorKey: "functionName",
		header: await t("Function"),
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "description",
		header: await t("Description"),
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "tag",
		header: await t("Tag"),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ _id: row._id, circuit: row.circuit }),
		id: "circuit",
		header: await t("Circuit"),
		maxSize: 100,
		cell: (props) => {
			return <div style={{ width: 100 }}>{EditableCell(props)}</div>;
		},
		footer: (props) => props.column.id,
	},
	{
		id: "action",
		enableSorting: false,
		accessorFn: (row) => row,
		cell: (info) => {
			const row = info.getValue();
			return (
				<div className="d-flex">
					{row.outputDeviceId && (
						<DeleteButton
							onClick={() => props.onUnlinkDevice(row.outputDeviceId)}
							className="ms-2"
						/>
					)}
				</div>
			);
		},
		header: () => (
			<span>
				<T s="ACTION" />
			</span>
		),
		footer: (props) => props.column.id,
	},
];
