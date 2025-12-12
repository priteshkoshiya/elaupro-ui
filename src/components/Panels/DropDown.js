import PdfButton from "./PdfButton";
import AddButton from "./AddButton";
import editImg from "../common/Buttons/images/edit.svg";
import { Link } from "react-router-dom";
import deleteImg from "../common/Buttons/images/delete.svg";
import T from "../../libs/translate/Component";
import { useState, useEffect } from "react";

/**
 * These are some small buttons used in the dropdown component.
 * The other buttons are defined in their own files
 */

function DeleteButton({ deleteCallback }) {
	return (
		<>
			<div
				role="button"
				className="bord-circle ms-2 w-100 h-100 d-flex align-items-center"
				onClick={deleteCallback}
			>
				<img src={deleteImg} height={25} />
				<span className="ms-2">
					<T s="Delete" />
				</span>
			</div>
		</>
	);
}

function EditButton({ editLink }) {
	return (
		<>
			<Link
				to={editLink}
				style={{ textDecoration: "none" }}
				className="bord-circle ms-2 w-100 h-100 d-flex align-items-center"
			>
				<img src={editImg} height={25} />
				<span className="ms-2">
					<T s="Edit channels" />
				</span>
			</Link>
		</>
	);
}

function ThreeDotsButton() {
	return (
		<>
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
		</>
	);
}

// so that we don't have to refetch in on remount
const cache = {};

/**
 * DropDown component that shows the action buttons
 */

export default function DropDown({ row, editLink, deleteCallback }) {
	const reference = row.referenceFormatted?.label;

	// values for pdf button
	const [isValidPDF, setIsValidPDF] = useState(false);
	const [dataSheetUrl, setDataSheetUrl] = useState("#");

	// see if pdf datasheet url is valid
	useEffect(() => {
		(async () => {
			let json = {};
			if (reference in cache) {
				// use cache
				json = { exists: true, url: cache[reference] };
			} else {
				// not in cahce - fetch data
				const r = await fetch(`/api/v1/datasheet/test/${reference}`);
				json = await r.json();
			}
			// set variables from data
			setDataSheetUrl(String(json.url));
			setIsValidPDF(Boolean(json.exists));

			// only cache successes - to allow refetch
			if (Boolean(json.exists)) {
				cache[reference] = json.url;
			}
		})();
	}, [reference]);

	return (
		<>
			<div className="dropdown">
				<ThreeDotsButton />
				<div className="dropdown-menu dropdown-menu-end dropdown-base">
					<nav className="nav-dropdown">
						{row?.reference === "MSA-810" && (
							<>
								<div className="nav-item">
									<AddButton deviceId={row._id} masterModule={row} />
								</div>
								<div className="nav-item">
									<EditButton editLink={editLink} />
								</div>
							</>
						)}
						{isValidPDF && (
							<div className="nav-item">
								<PdfButton dataSheetUrl={dataSheetUrl} />
							</div>
						)}
						<div className="nav-item">
							<DeleteButton deleteCallback={deleteCallback} />
						</div>
					</nav>
				</div>
			</div>
		</>
	);
}
