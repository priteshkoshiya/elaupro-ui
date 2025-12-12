"use strict";

import { IoCloudDownloadOutline } from "react-icons/io5";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import confirmModal from "../Modals/Confirm";

import t from "../../libs/translate/function";

const TableRow = ({
	fileName,
	createdBy,
	folder,
	createdDate,
	fileId,
	refreshData,
}) => {
	const { project_id } = useParams();
	const rd = new Date(createdDate);
	const formattedDate = `${rd.getDate()}/${rd.getMonth() + 1}/${rd.getFullYear()}`;

	// download action pressed to get document content
	async function fetchAndDownloadFile() {
		// fetch pdf data
		let url = `/api/v1/${project_id}/files/${fileId}`;
		const r = await fetch(url);
		const blob = await r.blob();
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);

		// download file
		a.setAttribute("download", fileName);
		a.click();
	}

	// delete action pressed
	async function deleteFile() {
		const confirmMsg = await t("This file will be deleted");
		if (!(await confirmModal(confirmMsg))) return;
		const res = await fetch(`/api/v1/${project_id}/files/${fileId}`, {
			method: "DELETE",
		});
		refreshData();

		// stop if everyhting went fine
		if (res.ok) return;

		// result is not ok - show error
		let errorMessage = await t("An error occurred. Please try again later");
		switch (res.status) {
			case 403:
				errorMessage = await t("You are not allowed to delete files");
				break;
		}

		toast.error(errorMessage);
	}

	return (
		<tr>
			<th scope="row">
				<input type="checkbox" className="form-check-input s-md" />
			</th>
			<td className="fw-bold txt-color-dark-2">
				<div className="d-flex align-items-center">
					<div className="ms-2">{fileName}</div>
				</div>
			</td>
			<td className="fw-bold txt-color-dark-2">
				<div className="d-flex align-items-center">
					<div className="ms-2">{createdBy}</div>
				</div>
			</td>
			<td className="ph-4 fw-medium txt-color-dark-3">{folder}</td>
			<td className="ph-4 fw-medium txt-color-dark-3">{formattedDate}</td>
			<td className="d-flex align-items-center">
				<div
					onClick={fetchAndDownloadFile}
					className="btn-icn size-30 bord-circle"
					style={{ cursor: "pointer" }}
					download={fileName}
				>
					<IoCloudDownloadOutline />
				</div>
				<div
					onClick={deleteFile}
					style={{ cursor: "pointer" }}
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
