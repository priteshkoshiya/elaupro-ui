import React from "react";
import { selectColumn } from "../ReactTable";
import { Link } from "react-router-dom";

import T from "../../libs/translate/Component";

const buildingAreaColumns = (props) => [
	selectColumn,
	{
		accessorFn: (row) => ({ name: row.name, id: row._id, icon: row.icon }),
		id: "name",
		cell: (info) => {
			const { id, icon, name } = info.getValue();
			return (
				<div className="row g-0 align-items-center">
					<div className="col-auto">
						<div className="mini-ava">
							{icon ? (
								<i className={icon}></i>
							) : (
								<img src="/assets/images/icons/opened-door-aperture.svg" />
							)}
						</div>
					</div>
					<div className="col ps-2">
						<Link
							to={`/projects/${props.project_id}/buildings/${props.building_id}/devices#${id}`}
							className="fw-bold txt-color-dark-2"
						>
							{name}
						</Link>
					</div>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Room name" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "description",
		cell: (info) => info.getValue(),
		header: () => (
			<span>
				<T s="Description" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "deviceCount",
		cell: (info) => info.getValue(),
		header: () => (
			<span>
				<T s="DEVICES" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ light: row.light, _id: row._id }),
		id: "light",
		cell: (info) => {
			const { light, _id } = info.getValue();
			return (
				<div className="form-switch">
					<input
						className="form-check-input s-sm"
						name="light"
						checked={!!light}
						onChange={(e) => {
							props.updateSwitchers(e, props.areaId, _id);
						}}
						type="checkbox"
						role="switch"
					/>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Lights" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ shutter: row.shutter, _id: row._id }),
		id: "shutter",
		cell: (info) => {
			const { shutter, _id } = info.getValue();
			return (
				<div className="form-switch">
					<input
						className="form-check-input s-sm"
						name="shutter"
						checked={!!shutter}
						onChange={(e) => {
							props.updateSwitchers(e, props.areaId, _id);
						}}
						type="checkbox"
						role="switch"
					/>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Shutters" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ temperature: row.temperature, _id: row._id }),
		id: "temperature",
		cell: (info) => {
			const { temperature, _id } = info.getValue();
			return (
				<div className="form-switch">
					<input
						className="form-check-input s-sm"
						name="temperature"
						checked={!!temperature}
						onChange={(e) => {
							props.updateSwitchers(e, props.areaId, _id);
						}}
						type="checkbox"
						role="switch"
					/>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Temperature" />
			</span>
		),
		footer: (props) => props.column.id,
	},
	{
		accessorFn: (row) => ({ permissions: row.permissions, _id: row._id }),
		id: "permissions",
		cell: (info) => {
			const { permissions, _id } = info.getValue();
			return (
				<div className="form-number">
					<button
						className="num-contrls ctr-minus"
						onClick={() => props.updatePermissions(-1, props.areaId, _id)}
					>
						-
					</button>
					<input
						type="number"
						min="1"
						max="999"
						step="1"
						name="permissions"
						value={permissions || 1}
					/>
					<button
						className="num-contrls ctr-plus"
						onClick={() => props.updatePermissions(1, props.areaId, _id)}
					>
						+
					</button>
				</div>
			);
		},
		header: () => (
			<span>
				<T s="Permissions" />
			</span>
		),
		footer: (props) => props.column.id,
	},

	{
		id: "action",
		accessorFn: (row) => row,
		cell: (info) => {
			const row = info.getValue();
			return (
				<>
					<a
						onClick={() => props.onEdit({ areaId: props.areaId, ...row })}
						className="btn-icn size-30 bord-circle"
					>
						<svg
							width="12"
							height="12"
							viewBox="0 0 12 12"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M6.63017 1.79962L2.52517 6.14462C2.37017 6.30962 2.22017 6.63462 2.19017 6.85962L2.00517 8.47962C1.94017 9.06462 2.36017 9.46462 2.94017 9.36462L4.55017 9.08962C4.77517 9.04962 5.09017 8.88462 5.24517 8.71462L9.35017 4.36962C10.0602 3.61962 10.3802 2.76462 9.27517 1.71962C8.17517 0.68462 7.34017 1.04962 6.63017 1.79962Z"
								stroke="currentColor"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M5.94482 2.52539C6.15982 3.90539 7.27982 4.96039 8.66982 5.10039"
								stroke="currentColor"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M1.5 11H10.5"
								stroke="currentColor"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</a>
					<a
						href="#"
						className="btn-icn size-30 bord-circle ms-2"
						onClick={() => props.removeRoom(props.areaId, row._id)}
					>
						<svg
							width="12"
							height="12"
							viewBox="0 0 12 12"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M10.5 2.99023C8.835 2.82523 7.16 2.74023 5.49 2.74023C4.5 2.74023 3.51 2.79023 2.52 2.89023L1.5 2.99023"
								stroke="currentColor"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M4.25 2.485L4.36 1.83C4.44 1.355 4.5 1 5.345 1H6.655C7.5 1 7.565 1.375 7.64 1.835L7.75 2.485"
								stroke="currentColor"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M9.4252 4.57031L9.1002 9.60531C9.0452 10.3903 9.0002 11.0003 7.6052 11.0003H4.3952C3.0002 11.0003 2.9552 10.3903 2.9002 9.60531L2.5752 4.57031"
								stroke="currentColor"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M5.16504 8.25H6.83004"
								stroke="currentColor"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M4.75 6.25H7.25"
								stroke="currentColor"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</a>
				</>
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

export default buildingAreaColumns;
