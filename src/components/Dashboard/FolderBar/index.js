import { useState, useEffect } from "react";
import toStorageObject from "../toStorageObject";

import blueFolder from "./blue-folder.svg";
import yellowFolder from "./yellow-folder.svg";
import greenFolder from "./green-folder.svg";

import "./index.css";

// the three colored folders at the bottom of the page
const FolderBar = () => {
	const [fileCount, setFileCount] = useState(0);
	const [projectCount, setProjectCount] = useState(0);
	const [serverCount, setServerCount] = useState(0);
	const [dbSize, setDbSize] = useState({ value: 0, unit: "Go" });
	const [s3Storage, setS3Storage] = useState({ value: 0, unit: "Go" });

	// fetch data on component mount
	useEffect(() => {
		fetch("/api/v1/superAdmin/s3Storage")
			.then((r) => {
				if (!r.ok) return undefined;
				return r.json();
			})
			.then((json) => {
				setS3Storage(toStorageObject(json?.size));
				setFileCount(json?.count ?? 0);
			});
		fetch("/api/v1/superAdmin/projects/count")
			.then((r) => {
				if (!r.ok) return undefined;
				return r.json();
			})
			.then((json) => setProjectCount(json?.count ?? 0));

		fetch("/api/v1/superAdmin/dbInfo")
			.then((r) => {
				if (!r.ok) return undefined;
				return r.json();
			})
			.then((json) => setDbSize(toStorageObject(json?.totalSize)));
		fetch("/api/v1/superAdmin/servers")
			.then((r) => {
				if (!r.ok) return undefined;
				return r.json();
			})
			.then((json) => setServerCount(json?.count ?? 0));
	}, []);

	return (
		<div className="folders">
			<div className="folder-container">
				<div className="folder-left">
					<div>
						<img alt="blue folder icon" src={blueFolder} />
					</div>
					<div className="folder-name">Files</div>
					<div className="file-count">{fileCount} Files</div>
				</div>
				<div className="folder-right">
					<div className="ellipse" style={{ borderColor: "#623cea" }}></div>
					<div className="ellipse-content">
						{s3Storage.value} {s3Storage.unit}
					</div>
				</div>
			</div>
			<div className="folder-container">
				<div className="folder-left">
					<img alt="yellow folder icon" src={yellowFolder} />
					<div className="folder-name">Database</div>
				</div>
				<div className="folder-right">
					<div className="ellipse" style={{ borderColor: "#FFA000" }}></div>
					<div className="ellipse-content">
						{dbSize.value} {dbSize.unit}
					</div>
				</div>
			</div>
			<div className="folder-container">
				<div className="folder-left">
					<img alt="green folder icon" src={greenFolder} />
					<div className="folder-name">Projects</div>
				</div>
				<div className="folder-right">
					<div className="ellipse" style={{ borderColor: "#18A0FB" }}></div>
					<div className="ellipse-content">{projectCount}</div>
				</div>
			</div>
			<div className="folder-container">
				<div className="folder-left">
					<img alt="green folder icon" src={greenFolder} />
					<div className="folder-name">Servers</div>
				</div>
				<div className="folder-right">
					<div className="ellipse" style={{ borderColor: "#18A0FB" }}></div>
					<div className="ellipse-content">{serverCount}</div>
				</div>
			</div>
		</div>
	);
};

export default FolderBar;
