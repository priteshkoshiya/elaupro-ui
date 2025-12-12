"use strict";

/**
 * This component contains the title of the overview page
 * and the search bar to filter the table
 */

import { useState, useEffect } from "react";

import t from "../../libs/translate/function";
import T from "../../libs/translate/Component";

const Title = (props) => {
	// will be called on each key stroke in th esearch bar
	async function filterData(filter) {
		// case insensitive search
		filter = filter.toLowerCase();

		// translations of input values
		const inpT = await t("input actuator");
		const outpT = await t("output actuator");

		// converting data to string that contains useful keywords
		const newData = props.fullData.filter((d) => {
			const toTest = JSON.stringify([
				d.isInput ? inpT : outpT,
				d.room,
				d.area,
				d.type,
			]).toLowerCase();

			// filter if does not contain search field
			return toTest.includes(filter);
		});

		// set data use for table to filtered data
		props.setData(newData);
	}

	const [filterPH, setFilterPH] = useState("");
	useEffect(() => {
		t("Search Filter Category, type ").then(setFilterPH);
	}, []);

	return (
		<div className="row align-items-center mb-4">
			<div className="col-5">
				<h3 className="fw-black">
					<T s="Overview" />
				</h3>
			</div>
			<div className="col-7 text-end d-flex align-items-center justify-content-end">
				<div className="search-block search-filter ms-3">
					<div className="inp-bl has-icn-s">
						<input
							type="text"
							name="search"
							placeholder={filterPH}
							className="form-control search-inp"
							onChange={(e) => filterData(e.target.value)}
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
		</div>
	);
};

export default Title;
