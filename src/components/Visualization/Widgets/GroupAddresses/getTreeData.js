"use strict";

// value is set in getTreeData()
let id_counter;

// computes main group of node
function getMainGroup(rangeStart) {
	rangeStart = Number(rangeStart);
	if (rangeStart === 1) {
		return 0;
	}
	return rangeStart / 8 / 256;
}

// computes mid group of node
function getMidGroup(rangeStart, mainGroup) {
	rangeStart = Number(rangeStart);
	mainGroup = Number(mainGroup);
	if (rangeStart === 1) {
		return 0;
	}
	return (rangeStart - mainGroup * 8 * 256) / 256;
}

// format DPTS of format "DPST-x-y" to "x.yyy"
function formatDPTs(DPTs) {
	const regex = /^DPST-\d+-\d+$/;
	if (!DPTs?.match(regex)) {
		return null;
	}
	DPTs = DPTs.substring("DPST-".length);
	let [x, y] = DPTs.split("-");
	while (x.length && x[0] === "0") {
		x = x.substring(1);
	}
	while (y.length && y[0] === "0") {
		y = y.substring(1);
	}
	while (y.length < 3) {
		y = "0" + y;
	}
	while (x.length < 1) {
		x = "0" + x;
	}
	return `${x}.${y}`;
}

// recursive function to add a nodes + its children
function addNodes(parentId, nodes, data, depths = []) {
	for (const a of data) {
		// mainGroup/midGroup/endGroup before name
		let depthTag = [];
		switch (depths.length) {
			case 0:
				depthTag = depths.concat(
					getMainGroup(a["_attributes"]?.RangeStart ?? 0),
				);
				break;
			case 1:
				depthTag = depths.concat(
					getMidGroup(a["_attributes"]?.RangeStart ?? 0, depths[0]),
				);
				break;
			default:
				depthTag = (a["_attributes"]?.Address ?? "0/0/0")
					.split("/")
					.map((n) => Number(n));
		}

		// default val of node to be added
		const node = { data: { depthTag: depthTag.join("/") } };

		// add node to nodes array
		nodes.push(node);

		// draggable if not first / second depth
		node.data["draggable"] = depthTag.length >= 3;

		// node id === prev node id + 1
		id_counter++;
		node["id"] = id_counter;

		// for tree structure
		node["parent"] = parentId;

		// format DPTS to elaupro format
		const formattedDPTs = formatDPTs(a["_attributes"]["DPTs"]);
		if (formattedDPTs) {
			node["data"]["formattedDPTs"] = formattedDPTs;
		}

		// in case it needs to be used by tree component
		const attributes = a["_attributes"] ?? {};
		node["data"]["attributes"] = attributes;

		// mandatory to have default name for tree row
		node["text"] = attributes.Name;

		// if there are children, it is a folder
		let children = a["GroupRange"] ?? a["GroupAddress"];
		if (children) {
			if (children.length === undefined) {
				children = [children];
			}

			// add children to ndoes array
			addNodes(node["id"], nodes, children, depthTag);
		}
	}
}

// fetches and maps group addresses data for treeview
export default async function getTreeData(buildingId) {
	// fetch data
	const r = await fetch(`/api/v1/group-address/fromBuilding/${buildingId}`);
	const data = await r.json();

	// return value
	const nodes = [];
	// set counter to 0, will be incremented by recursive function
	id_counter = 0;

	// fill nodes array
	addNodes(0, nodes, data);

	return nodes;
}
