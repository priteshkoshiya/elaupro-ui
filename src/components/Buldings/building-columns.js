import React from "react";
import { selectColumn } from "../ReactTable";
import { Link } from "react-router-dom";
import { checkPermission } from "../../permissions/check-permission";

import T from "../../libs/translate/Component";

const buildingColumns = (props) => [
	selectColumn,
	{
		accessorFn: (row) => ({ name: row.name, id: row._id }),
		id: "name",
		cell: (info) => (
			<Link
				to={`/projects/${props.project_id}/buildings/${info.getValue().id}`}
				className="fw-bold txt-color-dark-2"
				data-permission={"buildings"}
				onClick={checkPermission}
			>
				{info.getValue().name}
			</Link>
		),
		header: () => <span><T s="BUILDINGS NAME" /></span>,
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "roomCount",
		cell: (info) => {
			return info.getValue() || 0;
		},
		header: () => <span><T s="ROOMS" /></span>,
		footer: (props) => props.column.id,
	},
	{
		accessorKey: "deviceCount",
		cell: (info) => {
			return info.getValue() || 0;
		},
		header: () => <span><T s="DEVICES" /></span>,
		footer: (props) => props.column.id,
	},

	{
		id: "action",
		accessorFn: (row) => row._id,
		cell: (info) => {
			const id = info.getValue();
			return (
				<div className="d-flex">
					<Link
						to={`/projects/${props.project_id}/buildings/${id}/devices`}
						className="btn-icn size-30 bord-circle ms-2"
					>
						<svg
							width="20"
							height="20"
							viewBox="0 0 20 20"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M16.6665 10.1665V11.5833C16.6665 14.2083 15.1665 15.3333 12.9165 15.3333H5.4165C3.1665 15.3333 1.6665 14.2083 1.6665 11.5833V7.08325C1.6665 4.45825 3.1665 3.33325 5.4165 3.33325H7.6665C7.55817 3.64992 7.49984 3.99992 7.49984 4.37492V7.62494C7.49984 8.43327 7.7665 9.11659 8.2415 9.59159C8.7165 10.0666 9.39984 10.3333 10.2082 10.3333V11.4916C10.2082 11.9166 10.6915 12.1749 11.0498 11.9415L13.4582 10.3333H15.6248C15.9998 10.3333 16.3498 10.2749 16.6665 10.1665Z"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M18.3333 4.37508V7.6251C18.3333 8.86677 17.7 9.80004 16.6667 10.1667C16.35 10.275 16 10.3334 15.625 10.3334H13.4583L11.05 11.9417C10.6917 12.175 10.2083 11.9168 10.2083 11.4918V10.3334C9.4 10.3334 8.71667 10.0668 8.24167 9.59176C7.76667 9.11676 7.5 8.43343 7.5 7.6251V4.37508C7.5 4.00008 7.55833 3.65008 7.66667 3.33341C8.03333 2.30008 8.96667 1.66675 10.2083 1.66675H15.625C17.25 1.66675 18.3333 2.75008 18.3333 4.37508Z"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M6.1665 18.3333H12.1665"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M9.1665 15.3333V18.3332"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeMiterlimit="10"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M15.4129 6.04167H15.4204"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M13.0799 6.04167H13.0874"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M10.7459 6.04167H10.7534"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</Link>
					<a
						onClick={() => props.onEdit(id)}
						className="btn-icn size-30 bord-circle ms-2"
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
						onClick={() => props.onDelete(id)}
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
				</div>
			);
		},
		header: () => <span><T s="ACTION" /></span>,
		footer: (props) => props.column.id,
	},
];

export default buildingColumns;
