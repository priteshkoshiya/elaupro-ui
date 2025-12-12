import React from "react";
import EditButton from "../../common/Buttons/EditButton";
import DeleteButton from "../../common/Buttons/DeleteButton";

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";

export const protocolColumns = async (props) => [
	{
		accessorFn: (row) => ({ _id: row._id, name: row.name, displayName: row.displayName }),
		id: "name",
		header: await t("NAME"),
		cell: (info) => {
			const row = info.getValue();
			// Show displayName if present, with protocol type in parentheses
			// Otherwise just show protocol name
			if (row.displayName && row.displayName.trim() !== '') {
				return (
					<div className="fw-bold">
						{row.displayName}
						<span className="text-muted fw-normal ms-2">({row.name})</span>
					</div>
				);
			}
			return <div className="fw-bold">{row.name}</div>;
		},
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ _id: row._id, name: row.name }),
		id: "description",
		header: await t("DESCRIPTION"),
		cell: (info) => {
			const row = info.getValue();

			const protocolJson = props.protocolsJson.find(
				(protocol) => protocol.name?.toLowerCase() === row.name?.toLowerCase(),
			);
			return protocolJson?.description ?? "";
		},
		footer: (props) => props.column.id,
	},
	{
		id: "action",
		enableSorting: false,
		accessorFn: (row) => row,
		cell: (info) => {
			const row = info.getValue();

			const protocolJson = props.protocolsJson.find(
				(protocol) => protocol.name?.toLowerCase() === row.name?.toLowerCase(),
			);
			const isEditable = Boolean(protocolJson?.isEditable);
			const isDeletable = Boolean(protocolJson?.isDeletable);

			return (
				<div className="d-flex justify-content-end">
					{isEditable && (
						<>
							<EditButton
								onClick={() => props.editProtocol(row._id)}
							/>
						</>
					)}
					{(isDeletable && (
						<DeleteButton 
							onClick={() => props.onDeleteProtocol(row._id)}
							className="ms-2"
						/>
					)) || <div className="btn-icn size-30 ms-2"></div>}
				</div>
			);
		},
		header: (
			<div style={{ paddingLeft: 200 }} className="d-flex justify-content-end">
				<T s="ACTION" />
			</div>
		),
		footer: (props) => props.column.id,
	},
];
