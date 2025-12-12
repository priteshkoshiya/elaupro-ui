import toStorageObject from "../toStorageObject";
import { toast } from "react-toastify";
import { useState, useEffect } from "react";
import confirmModal from "../../Modals/Confirm";
import { Link } from "react-router-dom";

import t from "../../../libs/translate/function";

const TableRow = ({ rowData, refreshData }) => {
	const [isCurrentUser, setIsCurrentUser] = useState(false);
	useEffect(() => {
		fetch("/api/v1/account")
			.then((r) => r.json())
			.then(({ data }) => {
				setIsCurrentUser(data._id === rowData.id);
			});
	}, [rowData]);

	// delete action pressed
	async function deleteUser() {
		if (isCurrentUser) return;
		const confirmMsg = await t("This user will be deleted");
		if (!(await confirmModal(confirmMsg))) return;
		const res = await fetch(`/api/v1/superAdmin/delete/user/${rowData.id}`, {
			method: "DELETE",
		});
		refreshData();

		// stop if everyhting went fine
		if (res.ok) return;

		// result is not ok - show error
		const errorMessage = await t("An error occurred. Please try again later");
		toast.error(errorMessage);
	}

	async function toggleActivate() {
		if (isCurrentUser) return;
		const r = await fetch(
			`/api/v1/superAdmin/activateUser/${rowData.id}/${!rowData.active ? "true" : "false"}`,
		);
		if (r.ok) {
			return refreshData();
		}
		toast.error(`Failed to ${rowData.active ? "deactivate" : "activate"} user`);
	}

	return (
		<tr>
			<th scope="row">
				<input type="checkbox" className="form-check-input s-md" />
			</th>
			<td className="fw-bold txt-color-dark-2">
				<div className="d-flex align-items-center">
					<div className="ms-2">{rowData.date}</div>
				</div>
			</td>
			<td className="fw-bold txt-color-dark-2">
				<div className="d-flex align-items-center">
					<Link to={`/account?show=${rowData.id}`} className="ms-2">
						{rowData.fullName}
					</Link>
				</div>
			</td>
			<td className="fw-bold txt-color-dark-2">
				<div className="d-flex align-items-center">
					<div className="ms-2">{rowData.email}</div>
				</div>
			</td>
			<td className="ph-4 fw-medium txt-color-dark-3">{rowData.projects}</td>
			<td className="ph-4 fw-medium txt-color-dark-3">
				{toStorageObject(rowData.files).value}{" "}
				{toStorageObject(rowData.files).unit}
			</td>
			<td className="ph-4 fw-medium txt-color-dark-3">
				<div className="form-switch">
					<input
						className="form-check-input s-sm"
						name="scene1"
						checked={rowData.active !== false}
						onChange={toggleActivate}
						type="checkbox"
						role="switch"
						disabled={isCurrentUser}
					/>
				</div>
			</td>
			<td className="ph-4 fw-medium txt-color-dark-3">{rowData.role}</td>
			<td className="d-flex align-items-center">
				<div
					onClick={deleteUser}
					style={{
						cursor: isCurrentUser ? "not-allowed" : "pointer",
						color: isCurrentUser ? "gray" : "black",
					}}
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
				</div>
			</td>
		</tr>
	);
};

export default TableRow;
