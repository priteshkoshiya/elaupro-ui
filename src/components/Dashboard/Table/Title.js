"use strict";

import { toast } from "react-toastify";
/**
 * This component is the header part of the "files" page.
 * This component also takes care of data filtering.
 */

import T from "../../../libs/translate/Component";
import t from "../../../libs/translate/function";

import { useState, useEffect } from "react";

const Title = ({ setFilteredData, fileNumber, fullData, setData, page }) => {
	// data filters
	const [filter, setFilter] = useState(""); // no filter

	// refilter data if anything changes. Case insensitive
	useEffect(() => {
		// converting data to string that contains useful keywords
		const newData = fullData.filter((d) => {
			const toTest = JSON.stringify([
				d.fullName,
				d.email,
				d.projects,
				d.files,
				d.role,
			]).toLowerCase();

			// filter for match, or folder
			return toTest.includes(filter.toLowerCase());
		});

		// set data use for table to filtered data
		setFilteredData(newData);
		setData(
			newData.slice(
				Number(page) * Number(fileNumber),
				Number(page) * Number(fileNumber) + Number(fileNumber),
			),
		);
	}, [filter, fileNumber, fullData, page]);

	const [filterPH, setFilterPH] = useState("");
	useEffect(() => {
		t("Filter users").then(setFilterPH);
	}, []);


	// when "Export" link is clicked - download using fetch API
	const onExportLinkClicked = async (e) => {
		e.preventDefault(); // prevent link from being submitted
		const url = `/api/v1/superAdmin/export`;
		const r = await fetch(url);
		const blob = await r.blob();
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);

		// download file
		const fileName = "ELAUPRO - User accounts.csv";
		a.setAttribute("download", fileName);
		a.click();
	};


	// return head HTML
	return (
		<div className="row align-items-center mb-4">
			<div className="col-5">
				<h3 className="fw-black">
					<T s="Dashboard" />
				</h3>
			</div>
			<div className="col-7 text-end d-flex align-items-center justify-content-end">
				<div className="search-block search-filter mx-3">
					<div className="inp-bl has-icn-s">
						<input
							type="text"
							name="search"
							placeholder={filterPH}
							className="form-control search-inp"
							onChange={(e) => setFilter(e.target.value)}
						/>
						<div className="icn icn-pos-s">
							<svg
								width="17"
								height="18"
								viewBox="0 0 17 18"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M7.4375 13.25C10.3715 13.25 12.75 10.8715 12.75 7.9375C12.75 5.00349 10.3715 2.625 7.4375 2.625C4.50349 2.625 2.125 5.00349 2.125 7.9375C2.125 10.8715 4.50349 13.25 7.4375 13.25Z"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
								<path
									d="M14.8752 15.3749L11.3335 11.8333"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</div>
					</div>
				</div>
				<a
					href="#"
					onClick={onExportLinkClicked}
					target="_blank"
					className="cl-btn c-transp c-dark-3 s-sm has-expr"
				>
					<T s="Export" />
				</a>
			</div>
		</div>
	);
};

export default Title;
