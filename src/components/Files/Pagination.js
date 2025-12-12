"use strict";

/**
 * This component represents the pagination below the "files" page
 */

import { useState, useEffect } from "react";

import T from "../../libs/translate/Component";

// N of possible pagination. 5 is the default one. Do not remove it.
const paginationOptions = [5, 10, 20];

const Pagination = ({
	page, // page we are currently on
	setPage, // change page
	filteredData, // data filtered without pagination filtering
	setFileNumber, // change N of files per page
	fileNumber, // N of files per page
}) => {
	// count N of pages to represent all files
	const [pages, setPages] = useState(
		Math.floor(filteredData.length / fileNumber),
	);

	// update available pages
	useEffect(() => {
		setPages(Math.ceil(filteredData.length / fileNumber));
	}, [filteredData, fileNumber]);

	// update current page if pages change
	useEffect(() => {
		if (page >= pages) {
			setPage(0);
		}
	}, [page, pages]);

	// return html of pagination section
	return (
		<div className="cl-pagination txt-color-dark-3 mt-4">
			<div className="row align-items-center">
				<div className="col-5 d-flex align-items-center">
					<div className="h6 fw-medium">
						<T s="Show result" />
					</div>
					<select
						onChange={(e) => setFileNumber(e.target.value)}
						defaultValue={5}
						name="limit"
						className="mx-2"
					>
						{paginationOptions.map((p, i) => (
							<option key={i} value={p}>
								{p}
							</option>
						))}
					</select>
					<div className="h6 fw-medium">
						<T s="out of" />{" "}
						<span className="txt-color-primary">{filteredData.length}</span>
					</div>
				</div>
				<div className="col-7">
					<div className="pages d-flex align-items-center justify-content-end">
						{page > 2 && (
							<a onClick={() => setPage(0)} href="#start">
								<svg
									width="14"
									height="14"
									viewBox="0 0 14 14"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M8.75007 11.62L4.94674 7.81667C4.49757 7.3675 4.49757 6.6325 4.94674 6.18334L8.75007 2.38"
										stroke="currentColor"
										strokeWidth="1.5"
										strokeMiterlimit="10"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							</a>
						)}
						{Array.from(Array(pages).keys())
							.filter((p) => Math.abs(p - page) <= 2)
							.map((p) => (
								<a
									key={p}
									href={`#page${p + 1}`}
									className={page === p ? "active" : ""}
									onClick={() => setPage(p)}
								>
									{p + 1}
								</a>
							))}
						{page < pages - 3 && (
							<a onClick={() => setPage(pages - 1)} href="#end">
								<svg
									width="20"
									height="20"
									viewBox="0 0 20 20"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M7.4248 16.5999L12.8581 11.1666C13.4998 10.5249 13.4998 9.4749 12.8581 8.83324L7.4248 3.3999"
										stroke="currentColor"
										strokeWidth="1.5"
										strokeMiterlimit="10"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							</a>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Pagination;
