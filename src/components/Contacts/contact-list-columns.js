import { selectColumn } from "../ReactTable";
import React from "react";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";
import EditButton from "../common/Buttons/EditButton";
import DeleteButton from "../common/Buttons/DeleteButton";

export async function contactListColumns(props) {
	return [
		selectColumn,
		{
			accessorFn: (row) => `${row.firstName || ""} ${row.lastName || ""}`,
			id: "fullName",
			header: await t("FULL NAME"),
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "email",
			header: await t("EMAIL"),
			footer: (props) => props.column.id,
		},
		{
			accessorKey: "projectsLinked",
			header: await t("PROJECTS"),
			footer: (props) => props.column.id,
			cell: (info) => {
				const projects = info.getValue();
				if (!projects) {
					return <></>;
				}
				return (
					<div>
						{projects.map((project) => {
							return (
								<div className="cl-tag me-2" key={project._id}>
									{project?.name}
								</div>
							);
						})}
					</div>
				);
			},
		},

		{
			accessorKey: "role",
			header: await t("ROLE"),
			footer: (props) => props.column.id,
			cell: (info) => {
				const val = info.getValue();
				return val?.name;
			},
		},
		{
			accessorKey: "isCompanyMember",
			header: await t("IS MEMBER"),
			footer: (props) => props.column.id,
			cell: (info) => {
				const val = info.getValue();
				return val ? (
					<i className="fa-regular fa-check text-success w-100 text-center" />
				) : (
					""
				);
			},
		},
		{
			id: "action",
			enableSorting: false,
			accessorFn: (row) => row,
			cell: (info) => {
				const row = info.getValue();

				return (
					<div className="d-flex">
						{row?.isCompanyMember ? (
							<button
								className={`btn-icn size-30 bord-circle ms-2 `}
								onClick={() => props.onSendInvitation(row._id)}
							>
								<i className="fa-regular fa-envelope-dot" />
							</button>
						) : (
							<button
								className={`btn-icn size-30 bord-circle ms-2 `}
								onClick={() => props.onSendProjectSharedMessage(row._id)}
							>
								<i className="fa-regular fa-envelope-dot" />
							</button>
						)}
						<EditButton onClick={() => props.onEdit(row._id)}/>
						<DeleteButton 
							onClick={() => props.onDelete(row._id)}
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
}
