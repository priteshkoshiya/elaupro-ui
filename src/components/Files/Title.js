"use strict";

/**
 * This component is the header part of the "files" page.
 * This component also takes care of data filtering.
 */

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

import UploadModal from "./UploadModal";

import { useState, useEffect } from "react";

// return all unique folders from all files
function extractFolders(data) {
	const folders = Array.from(new Set(data.map((file) => file.folder)));
	// first folder is all folder
	return [""].concat(folders);
}

const Title = ({ setFilteredData, fileNumber, fullData, setData, page }) => {
	// data filters
	const [filter, setFilter] = useState(""); // no filter
	// you can add folders here
	const [folderMap, setFolderMap] = useState(extractFolders(fullData));
	// currently selected folder
	const [folder, setFolder] = useState(0); // all folders by default

	// change folders if data changes
	useEffect(() => {
		setFolderMap(extractFolders(fullData));
	}, [fullData]);

	// refilter data if anything changes. Case insensitive
	useEffect(() => {
		// map index to string of folder
		const folderFilter = folderMap[folder];

		// converting data to string that contains useful keywords
		const newData = fullData.filter((d) => {
			const rd = new Date(d.createdAt);
			const formattedDate = `${rd.getDate()}/${rd.getMonth() + 1}/${rd.getFullYear()}`;
			const toTest = JSON.stringify([
				d.name,
				d.author,
				d.folder,
				d.type,
				formattedDate,
			]).toLowerCase();

			// filter for match, or folder
			return (
				toTest.includes(filter.toLowerCase()) &&
				toTest.includes(folderFilter.toLowerCase())
			);
		});

		// set data use for table to filtered data
		setFilteredData(newData);
		setData(
			newData.slice(
				Number(page) * Number(fileNumber),
				Number(page) * Number(fileNumber) + Number(fileNumber),
			),
		);
	}, [filter, folder, fileNumber, fullData, page]);

	const [filterPH, setFilterPH] = useState("");
	useEffect(() => {
		t("Filter files, folders").then(setFilterPH);
	}, []);

	// return head HTML
	return (
		<div className="row align-items-center mb-4">
			<div className="col-5">
				<h3 className="fw-black">
					<T s="Project Files" />
				</h3>
			</div>
			<div className="col-7 text-end d-flex align-items-center justify-content-end">
				<select
					defaultValue="0"
					className="form-select select-filter ms-3"
					name="folder"
					onChange={(e) => setFolder(e.target.value)}
				>
					{folderMap.map((f, i) => (
						<option key={i} value={i}>
							{f === "" ? <T s="All Folders" /> : f}
						</option>
					))}
				</select>
				<a
					href="#"
					className="cl-btn c-transp c-dark-3 s-sm has-plus ms-3"
					data-bs-toggle="modal"
					data-bs-target="#modal-add-file"
				>
					<T s="Add File" />
				</a>
				<div className="search-block search-filter ms-3">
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
			</div>
			<UploadModal folderMap={folderMap} />
		</div>
	);
};

export default Title;
