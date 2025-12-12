import t from "../../../../libs/translate/function";
import { useState, useEffect } from "react";

// filter input to search a group address
export default function Filter({ setFilterWord, filterWord }) {
	// placeholder that will be translated
	const [filterPH, setFilterPH] = useState("");
	useEffect(() => {
		t("Filter name, address").then(setFilterPH);
	}, []);

	// return input search bar
	return (
		<>
			<div className="search-block search-filter">
				<div className="inp-bl has-icn-s">
					<input
						type="text"
						name="search"
						placeholder={filterPH}
						className="form-control search-inp"
						value={filterWord}
						onChange={(e) => setFilterWord(e.target.value)}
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
		</>
	);
}
