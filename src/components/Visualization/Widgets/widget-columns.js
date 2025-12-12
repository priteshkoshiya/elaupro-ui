import React from "react";
import EditButton from "../../common/Buttons/EditButton";
import DeleteButton from "../../common/Buttons/DeleteButton";

import t from "../../../libs/translate/function";
import T from "../../../libs/translate/Component";

// Helper function to truncate text with ellipsis
const truncateText = (text, maxLength = 25) => {
	if (!text) return "";
	return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
};

const TruncatedText = ({ text, maxLength = 25, width }) => {
	const truncated = truncateText(text, maxLength);

	return (
		<div 
			title={text} 
			style={{ 
				whiteSpace: "nowrap", 
				overflow: "hidden", 
				textOverflow: "ellipsis", 
				width: width || "100%",
				maxWidth: "100%",
				display: "inline-block"
			}}
		>
			{truncated}
		</div>
	);
};

async function widgetColumns(props) {
	const columns = [
		{
			accessorKey: "name",
			header: await t("Name"),
			size: "15%",
			cell: (info) => {
				const value = info.getValue();
				return <TruncatedText text={value} maxLength={20} width="140px" />;
			},
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "description",
			header: await t("Description"),
			size: "20%",
			cell: (info) => {
				const value = info.getValue();
				return <TruncatedText text={value} maxLength={30} width="180px" />;
			},
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "tag",
			header: await t("Tag"),
			size: "12%",
			cell: (info) => {
				const value = info.getValue();
				return <TruncatedText text={value} maxLength={15} width="110px" />;
			},
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "room",
			header: await t("Room"),
			size: "12%",
			cell: (info) => {
				const room = info.getValue();
				const roomName = room?.name || "";
				return <TruncatedText text={roomName} maxLength={15} width="110px" />;
			},
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "category",
			header: await t("Category"),
			size: "12%",
			cell: (info) => {
				const category = info.getValue();
				const categoryName = category?.name || "";
				return <TruncatedText text={categoryName} maxLength={15} width="110px" />;
			},
			footer: (props) => props.column.id,
		},
		{
			enableSorting: false,
			header: await t("visible"),
			accessorKey: "visible",
			size: "8%",
			accessorFn: (row) => row,
			cell: (info) => {
				const row = info.getValue();
				return (
					<div className="form-switch">
						<input
							className="form-check-input s-sm"
							name="scene1"
							checked={row.visible}
							onChange={() =>
								props.toggleVisibility(row, props.building_id, props.project_id)
							}
							type="checkbox"
							role="switch"
						/>
					</div>
				);
			},
			footer: (props) => props.column.id,
		},
		{
			id: "action",
			enableSorting: false,
			accessorFn: (row) => row,
			size: "11%",
			cell: (info) => {
				const row = info.getValue();
				return (
					<div className="d-flex">
						<EditButton
							to={`/projects/${props.project_id}/buildings/${props.building_id}/visualization/widgets/${row._id}`}
						/>
						<DeleteButton
							onClick={() => props.onDeleteWidget(row._id)}
							visible={!row.deviceId}
							className="ms-2"
						/>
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

	// Conditionally add error column only if there are errors to display
	if (props.hasErrors) {
		const errorColumn = {
			enableSorting: false,
			accessorKey: "error",
			header: await t("Error"),
			size: "10%",
			cell: (info) => {
				const value = info.getValue();
				if (value) {
					return <div className="cl-status st-2 c-danger">{value}</div>;
				}
				return "";
			},
			footer: (props) => props.column.id,
		};

		// Insert error column after name column (at index 1)
		columns.splice(1, 0, errorColumn);
	}

	return columns;
}

export default widgetColumns;
