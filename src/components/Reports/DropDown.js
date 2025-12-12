"use strict";

/*
  Dropdown for table row in report list
*/

import { IoCloudDownloadOutline } from "react-icons/io5";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import confirmModal from "../Modals/Confirm";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const DropDown = ({ refreshData, report }) => {
	const { project_id } = useParams();

	// download action pressed to get document content
	async function fetchAndDownloadFile() {
		// fetch pdf data
		let url = `/api/v1/${project_id}/reports/${report._id}`;
		const r = await fetch(url);
		const blob = await r.blob();
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);

		// buidling file name for download
		url = `/api/v1/projects/${project_id}`;
		const project = await fetch(url).then((r) => r.json());
		const fileName = `${project.data.name} - ${report.type} - V${report.version}`;

		// download file
		a.setAttribute("download", fileName);
		a.click();
	}

	// delete action pressed
	async function deleteFile() {
		if (!(await confirmModal(await t("This report will be deleted")))) return;
		const res = await fetch(`/api/v1/${project_id}/reports/${report._id}`, {
			method: "DELETE",
		});
		refreshData();

		// stop if everyhting went fine
		if (res.ok) return;

		// result is not ok - show error
		let errorMessage = await t("An error occurred. Please try again later");
		switch (res.status) {
			case 403:
				errorMessage = await t("You are not allowed to delete reports");
				break;
		}

		toast.error(errorMessage);
	}

	return (
		<>
			<div className="dropdown">
				<button
					className="btn-icn size-24 dropdown-toggle menu-arrow"
					type="button"
					data-bs-toggle="dropdown"
					aria-expanded="false"
				>
					<svg
						width="4"
						height="16"
						viewBox="0 0 4 16"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M2 16C1.45 16 0.979334 15.8043 0.588 15.413C0.196 15.021 0 14.55 0 14C0 13.45 0.196 12.979 0.588 12.587C0.979334 12.1957 1.45 12 2 12C2.55 12 3.021 12.1957 3.413 12.587C3.80433 12.979 4 13.45 4 14C4 14.55 3.80433 15.021 3.413 15.413C3.021 15.8043 2.55 16 2 16ZM2 10C1.45 10 0.979334 9.804 0.588 9.412C0.196 9.02067 0 8.55 0 8C0 7.45 0.196 6.979 0.588 6.587C0.979334 6.19567 1.45 6 2 6C2.55 6 3.021 6.19567 3.413 6.587C3.80433 6.979 4 7.45 4 8C4 8.55 3.80433 9.02067 3.413 9.412C3.021 9.804 2.55 10 2 10ZM2 4C1.45 4 0.979334 3.804 0.588 3.412C0.196 3.02067 0 2.55 0 2C0 1.45 0.196 0.979333 0.588 0.588C0.979334 0.196 1.45 0 2 0C2.55 0 3.021 0.196 3.413 0.588C3.80433 0.979333 4 1.45 4 2C4 2.55 3.80433 3.02067 3.413 3.412C3.021 3.804 2.55 4 2 4Z"
							fill="currentColor"
						/>
					</svg>
				</button>
				<div className="dropdown-menu dropdown-menu-end dropdown-base">
					<nav className="nav-dropdown">
						<div
							onClick={fetchAndDownloadFile}
							className="nav-item"
							style={{ cursor: "pointer" }}
							download="report.pdf"
						>
							<IoCloudDownloadOutline />
							<T s="Download" />
						</div>
						<div
							style={{ cursor: "pointer" }}
							onClick={deleteFile}
							className="nav-item"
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
							<T s="Delete" />
						</div>
					</nav>
				</div>
			</div>
		</>
	);
};

export default DropDown;
