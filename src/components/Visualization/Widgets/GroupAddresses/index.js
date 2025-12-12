import { useEffect, useState } from "react";
import TreeView from "./TreeView";
import getTreeData from "./getTreeData";
import Filter from "./Filter";
import { useParams } from "react-router";
import { Link } from "react-router-dom";
import ImportButton from "./ImportButton";

import T from "../../../../libs/translate/Component";

// apply filter set by filter input to data (before passing it to treeview)
const filterData = (data, filterWord) => {
	// do nothing if no  filter word
	if (!filterWord) {
		return data;
	}

	// case insensitive search
	filterWord = filterWord.toLowerCase();

	// convert node to text then see if it matches
	const filter = (node) =>
		JSON.stringify([node.text, node.data.depthTag])
			.toLowerCase()
			.includes(filterWord);

	// only select nodes that match search
	let filteredData = data.filter(filter);

	// removing trailing slash for easier regex comparison
	if (filterWord[filterWord.length - 1] === "/") {
		filterWord = filterWord.substring(0, filterWord.length - 1);
	}
	// all regexes to see if it is (in)complete address
	const addressRegex1 = /^\d+$/;
	const addressRegex2 = /^\d+\/\d+$/;
	const addressRegex3 = /^\d+\/\d+\/\d+$/;
	// convert string to array for perfect comparison
	const depthTagToArray = (depthTag) => {
		const r = depthTag.split("/").map((n) => Number(n));
		return r;
	};

	// if filter is address tag, then search only for matching addresses
	if (
		filterWord.match(addressRegex1) ||
		filterWord.match(addressRegex2) ||
		filterWord.match(addressRegex3)
	) {
		const dtf = depthTagToArray(filterWord);
		filteredData = filteredData.filter((node) => {
			const dt = depthTagToArray(node.data.depthTag);
			if (dt.length < dtf.length) {
				return false;
			}
			let r = true;
			dtf.forEach((n, i) => {
				r = r && n === dt[i];
			});
			return r;
		});
	}

	// nodes cannot be parentless - let's add their parents
	let parentless = [];
	do {
		// search for parentless nodes
		parentless = filteredData.filter((node) => {
			if (node.parent === 0) return false;
			const parent = filteredData.find((parent) => parent.id === node.parent);
			return !Boolean(parent);
		});

		// for each parentless node, add its parent
		parentless.forEach((node) => {
			filteredData.push(data.find((parent) => parent.id === node.parent));
		});
	} while (parentless.length); // continue until everyone has a parent

	// filter out nodes that are duplicate
	const idSet = new Set(filteredData.map((node) => node.id));

	// get back array form set
	const uniqueFilteredData = Array.from(idSet).map((id) =>
		data.find((node) => node.id === id),
	);

	return uniqueFilteredData;
};

/*
  group address tree view + search bar
  toExport will tell if we need to chagne layout and add export button
  */
export default function GroupAddresses({
	toExport = false,
	setDraggedNode = () => {},
}) {
	// data that will be passed to treeview
	const [treeData, setTreeData] = useState([]);
	// is treee data empty
	const [isEmpty, setIsEmpty] = useState(true);
	// word used to filter / search the data
	const [filterWord, setFilterWord] = useState("");

	// get building id and project id from url
	const { building_id, project_id } = useParams();

	// Always show tree in widget view, conditionally in export view
	// In widget view (toExport=false), always show to display empty state
	// In export view (toExport=true), always show for import functionality
	const showTree = true;

	// call it to refresh treeview
	async function refreshData(buildingId) {
		const array = await getTreeData(buildingId);
		setTreeData(array);
		setFilterWord("");
		setIsEmpty(array.length === 0);
	}

	// fetch data on mount
	useEffect(() => {
		refreshData(building_id);
	}, [building_id]);

	// change is empty if tree data changed
	useEffect(() => {
		setIsEmpty(treeData.length === 0);
	}, [treeData]);

	// return card with treeview + title + fitler input
	return (
		<>
			{showTree && (
				<div>
					{toExport && (
						<div className="d-flex justify-content-between mb-3">
							<h3 className="fw-bold">
								<T s="Import Group Addresses" />
							</h3>
							<div className="d-flex" style={{ gap: 20 }}>
								<Filter filterWord={filterWord} setFilterWord={setFilterWord} />
								<ImportButton
									refreshData={refreshData}
									buildingId={building_id}
								/>
							</div>
						</div>
					)}
					<div
						className="bg-white p-4"
						style={{ borderRadius: 20, height: "100%" }}
					>
						{!toExport && (
							<>
								<h3 className="fw-bold">
									<T s="Select Address" />
								</h3>
								<div className="my-3">
									<Filter
										filterWord={filterWord}
										setFilterWord={setFilterWord}
									/>
								</div>
							</>
						)}
						{(isEmpty && (
							<div className="d-flex flex-column align-items-center justify-content-center py-5">
								<div className="text-center text-muted mb-3">
									<i className="fa-light fa-folder-open fa-3x mb-3"></i>
									<p className="mb-2 fw-medium">
										<T s="No group addresses yet in the project" />
									</p>
									{!toExport && (
										<p className="mb-0 small">
											<T s="Import ETS Group addresses on the KNX page first" />
										</p>
									)}
								</div>
								{!toExport && project_id && building_id && (
									<Link
										to={`/projects/${project_id}/buildings/${building_id}/knx`}
										className="cl-btn mt-2"
									>
										<i className="fa-light fa-arrow-right me-2"></i>
										<T s="Go to KNX Page" />
									</Link>
								)}
							</div>
						)) || (
							<TreeView
								setDraggedNode={setDraggedNode}
								maxCharacters={toExport ? 100 : 70}
								initialOpen={Boolean(filterWord)}
								data={filterData(treeData, filterWord)}
							/>
						)}
					</div>
				</div>
			)}
		</>
	);
}
