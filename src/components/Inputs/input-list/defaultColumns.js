import { useState, useEffect } from "react";
import ChannelDropbox from "../../Devices/channel-dropbox";
import deleteImg from "../../common/Buttons/images/delete.svg";
import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";
import AddShortLong from "./AddShortLong";

// input shown when description is clicked
const DescriptionInput = ({ inputId, description, onChange, onBlur }) => {
	return (
		<>
			<input
				autoFocus={true}
				onKeyDown={(e) => {
					if (e.key === "Enter") {
						onBlur(e);
					}
				}}
				id={inputId}
				type="text"
				className={`py-3 d-inline-block border-0 border-bottom w-100`}
				value={description}
				onChange={onChange}
				onBlur={onBlur}
				style={{ maxHeight: 35 }}
			/>
		</>
	);
};

// cell of row that contains description
function DescriptionCell({ row, props }) {
	const { _id, description = "", actionId } = row;
	const inputId = `input_${_id}`;

	const [reactDesc, setReactDesc] = useState(description);
	const [hovered, setHovered] = useState(false);

	// input content
	useEffect(() => {
		setReactDesc(description);
	}, [description]);

	return (
		<div
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
		>
			{(props.editedInputId === _id && (
				<DescriptionInput
					description={reactDesc}
					setDescription={setReactDesc}
					inputId={inputId}
					onBlur={() => {
						props.onEditDescription(_id, reactDesc);
						props.setEditedInputId("");
					}}
					onChange={(e) => {
						setReactDesc(e.target.value ?? "");
					}}
				/>
			)) || (
					<span
						onClick={() => {
							props.setEditedInputId(_id);
						}}
						role="button"
					>
						{actionId &&
							(reactDesc || (
								<div
									style={{
										color: "#00000088",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
									className={
										hovered ? "py-3 border rounded" : "py-3 border border-white"
									}
								></div>
							))}
					</span>
				)}
		</div>
	);
}

export default async function defaultColumns(props) {
	return [
		{
			accessorKey: "index",
			id: "no",
			header: await t("No"),
			footer: (props) => props.column.id,
		},

		{
			accessorFn: (row) => row,
			id: "actionId",
			cell: (info) => {
				const row = info.getValue();

				// checking if the row's action can be changed
				const isShort = row.actionId?.value === "Short";
				const isLong = row.actionId?.value === "Long";
				const immutable = (isShort || isLong) && !row.canAdd;

				return (
					<>
						{row.actionId && (
							<>
								{(immutable && (
									<>
										<span className="ms-2">{row.actionId?.value}</span>
									</>
								)) || (
										<ChannelDropbox
											{...props.dropbox}
											options={props.actionOptions}
											value={row.actionId ?? {}}
											onChange={(value) =>
												props.onSelectChange(row._id, "actionId", value)
											}
										/>
									)}
							</>
						)}
					</>
				);
			},
			header: () => (
				<span>
					<T s="Action" />
				</span>
			),
			footer: (props) => props.column.id,
		},

		{
			accessorFn: (row) => row,
			id: "function",
			cell: (info) => {
				const row = info.getValue();
				const { _id, functionId, actionId } = row;

				const shortLongOnly = [16, 17];
				let options =
					actionId?.value === "Short/Long"
						? props.functionOptions?.filter((option) =>
							shortLongOnly.includes(option.value),
						)
						: props.functionOptions?.filter(
							(option) => !shortLongOnly.includes(option.value),
						);

				/*
					filter optinos according to compatibleInputFunction
					in channel-types.json
				*/
				if (actionId?.value !== "Short/Long" && row.compatibleInputFunction) {
					options = options.filter((option) =>
						row.compatibleInputFunction.includes(option.value),
					);
				}

				return (
					<>
						{actionId && (
							<ChannelDropbox
								{...props.dropbox}
								options={options}
								value={functionId}
								onChange={(value) =>
									props.onSelectChange(_id, "functionId", value)
								}
							/>
						)}
					</>
				);
			},
			header: () => (
				<span>
					<T s="Function" />
				</span>
			),
			footer: (props) => props.column.id,
		},

		{
			accessorKey: "tag",
			header: await t("Tag"),
			footer: (props) => props.column.id,
		},

		{
			accessorFn: (row) => ({
				_id: row._id,
				editing: row.editing,
				description: row.description,
				actionId: row.actionId,
			}),
			id: "description",
			header: await t("Description"),
			cell: (info) => {
				const row = info.getValue();
				return (
					<>
						<DescriptionCell row={row} props={props} />
					</>
				);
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
					<div className="d-flex justify-content-end me-4">
						{(row.actionId && (
							<>
								<AddShortLong row={row} />
								<button
									title="Delete Input"
									className="btn btn-link btn-icn size-30 bord-circle ms-2 "
									onClick={() => props.onDisconnect(row._id)}
								>
									<img src={deleteImg} />
								</button>
							</>
						)) || (
								<button
									title="Add Input"
									className={`btn btn-link btn-icn size-30 bord-circle ms-2 `}
									onClick={() => props.onDrop({}, row._id)}
								>
									<i className="fad fa-plus"></i>
								</button>
							)}
					</div>
				);
			},
			header: () => (
				<span className="d-flex justify-content-end me-4">
					<T s="ACTION" />
				</span>
			),
			footer: (props) => props.column.id,
		},
	];
}
