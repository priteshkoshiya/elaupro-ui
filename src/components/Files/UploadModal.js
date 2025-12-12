"use strict";

/**
 * This component represents the modal that apppears when clicking the
 * "+ Add File" button.
 */

import RenderInModal from "../Helpers/render-in-modal";
import readFileContent from "../../libs/readFileContent";

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const BrowseButton = () => {
	// hide input to make it look like a link
	const inputStyle = {
		display: "none",
	};
	const labelStyle = {
		cursor: "pointer",
	};

	// html of "browse" file submit button
	return (
		<>
			<label htmlFor="input-file">
				<span style={labelStyle} className="txt-color-primary">
					<T s="Browse" />
				</span>
			</label>
			<input
				type="file"
				style={inputStyle}
				id="input-file"
				className="txt-color-primary"
				required
			/>
		</>
	);
};

// area where we can drag & drop a file into the input field
const HoverFile = () => {
	const [isHovered, setIsHovered] = useState(false);

	// prevent default drag/drop behavior
	const onDragLeave = (evt) => {
		setIsHovered(false);
		evt.preventDefault();
	};
	const onDragOver = (evt) => {
		setIsHovered(true);
		evt.preventDefault();
	};

	// automatically fill file name when file is added
	function fileAdded() {
		const fileInput = document.getElementById("input-file");
		const fName = fileInput.files[0]?.name ?? "";
		const nameInput = document.getElementById("input-filename");
		nameInput.value = fName;
	}

	// set file to input after dropping
	const onDrop = (evt) => {
		setIsHovered(false);
		evt.preventDefault();
		const fileInput = document.getElementById("input-file");
		fileInput.files = evt.dataTransfer.files;
		fileAdded();
	};

	// return drop file area
	return (
		<div
			onDragOver={onDragOver}
			onDragLeave={onDragLeave}
			onDrop={onDrop}
			onChange={fileAdded}
			className="drag-upload-files mb-4"
		>
			<img
				style={{
					pointerEvents: "none",
				}}
				height="80"
				src={
					isHovered
						? "/assets/images/icons/add.svg"
						: "/assets/images/cloud.svg"
				}
			/>
			<div className="ph-3 fw-medium mt-2">
				<T s="Drop your files here or" /> <BrowseButton />
			</div>
			<div className="small mt-1 txt-color-grey"><T s="Max size 20Mb" /></div>
		</div>
	);
};

// entire form of modal
const Form = ({ folderMap }) => {
	const { project_id } = useParams();
	// text in submit button
	const [submitTxt, setSubmitTxt] = useState("");
	const [fileSizeError, setFileSizeError] = useState(null);

	// default translated value of submitTxt
	useEffect(() => {
		t("Save").then(setSubmitTxt);
	}, []);

	// submit button pressed
	async function submit() {
		const nameInput = document.getElementById("input-filename");
		if (!nameInput.reportValidity()) return;
		const folderInput = document.getElementById("input-folder");
		if (!folderInput.reportValidity()) return;

		// Retrieve the first file from the FileList object
		const file = document.getElementById("input-file").files[0];

		// no file - don't submit
		if (!file) return;

		// Check file size (20MB limit)
		const maxSizeInBytes = 20 * 1024 * 1024; // 20MB
		if (file.size > maxSizeInBytes) {
			const errorMessage = await t("The file is too large : max file size 20Mb");
			setFileSizeError(errorMessage);
			return;
		} else {
			setFileSizeError(null);
		}

		// notify user that request has been sent
		setSubmitTxt((await t("Saving")) + "...");

		// get file info
		const fileBinary = await readFileContent(file);
		const fileName = nameInput.value;
		const folder = folderInput.value;
		const fileType = file.type;

		// build POST query with content
		const postBody = {
			fileBinary: btoa(fileBinary), // base64 encode bytes
			fileName: fileName,
			folder: folder,
			fileType: fileType,
		};
		const postHeaders = {
			Accept: "application/json",
			"Content-Type": "application/json",
		};

		// create new report
		const res = await fetch(`/api/v1/${project_id}/files/`, {
			method: "POST",
			headers: postHeaders,
			body: JSON.stringify(postBody),
		});

		// reload page to simulate form submit
		if (res.ok) {
			return window.location.reload();
		}

		// remove modal and backdrop
		document.getElementById("btn-modal-close").click();

		// result is not ok - show error
		let errorMessage = await t("An error occurred. Please try again later");
		switch (res.status) {
			case 507:
				errorMessage = await t("No more space available for project");
				break;
			case 403:
				errorMessage = await t("You are not allowed to upload files");
				break;
		}

		toast.error(errorMessage);

		// change back submit text just in case
		setSubmitTxt(await t("Save"));
	}

	// return html of entire form
	return (
		<form id="add-file-form">
			<HoverFile />
			<div className="mb-2">
				<label htmlFor="inp-filename" className="h5 fw-medium mb-2">
					<T s="File Name" />
				</label>
				<input
					name="filename"
					className="form-control"
					id="input-filename"
					required
				/>
			</div>
			{fileSizeError && (
				<div className="text-danger mb-1">{fileSizeError}</div>
			)}
			<div className="mb-4">
				<label htmlFor="input-folder" className="h5 fw-medium mb-2">
					<T s="Folder" />
				</label>
				<input
					name="folder"
					className="form-control"
					id="input-folder"
					list="folder-datalist"
					required
				/>
				<datalist id="folder-datalist">
					{folderMap.map((folder, i) => {
						if (folder === "") return ""; // skip empty folder
						return <option key={i} value={folder}></option>;
					})}
				</datalist>
			</div>
			<div>
				<button type="button" onClick={submit} className="cl-btn w-100">
					{submitTxt}
				</button>
			</div>
		</form>
	);
};

// main component of modal
const UploadModal = ({ folderMap }) => {
	const [textPH, setTextPH] = useState("");
	useEffect(() => {
		t("Type your message here...").then(setTextPH);
	}, []);

	return (
		<RenderInModal>
			<div className="modal fade modal-form" id="modal-add-file" tabIndex="-1">
				<div className="modal-dialog modal-dialog-centered s-sm">
					<div className="modal-content">
						<button
							type="button"
							className="cl-btn-close btn-icn"
							data-bs-dismiss="modal"
							aria-label="Close"
							id="btn-modal-close"
						>
							<img src="/assets/images/icons/modal-close.svg" />
						</button>
						<div className="modal-body">
							<h3 className="fw-bold txt-color-dark-1 mb-4">
								<T s="Upload New Files" />
							</h3>
							<Form folderMap={folderMap} />
						</div>
					</div>
				</div>
			</div>

			<div
				className="modal fade modal-form"
				id="modal-add-commets"
				tabIndex="-1"
			>
				<div className="modal-dialog modal-dialog-centered s-xl">
					<div className="modal-content">
						<button
							type="button"
							className="cl-btn-close btn-icn"
							data-bs-dismiss="modal"
							aria-label="Close"
						>
							<img src="/assets/images/icons/modal-close.svg" />
						</button>
						<div className="modal-head">
							<div className="ph-3 fw-bold">File Name</div>
							<div className="ph-4">File Name</div>
						</div>
						<div className="modal-body">
							<div className="comments-bl">
								<div className="comments-item row g-0">
									<div className="col-auto">
										<img
											src="/assets/images/avatars/avatar-1.png"
											className="avatar"
										/>
									</div>
									<div className="col ps-3">
										<div className="name">Nicolas Detournay</div>
										<div className="comment">
											Creation Ipsum is simply dummy text of the printing and
											typesetting industry.
										</div>
										<div className="date">06 Feb 2023, 09:04 PM</div>
									</div>
								</div>
								<div className="comments-item row g-0">
									<div className="col-auto">
										<img
											src="/assets/images/avatars/avatar-1.png"
											className="avatar"
										/>
									</div>
									<div className="col ps-3">
										<div className="name">Nicolas Detournay</div>
										<div className="comment">
											Creation Ipsum is simply dummy text of the printing and
											typesetting industry.
										</div>
										<div className="date">06 Feb 2023, 09:04 PM</div>
									</div>
								</div>
								<div className="comments-item row g-0">
									<div className="col-auto">
										<img
											src="/assets/images/avatars/avatar-1.png"
											className="avatar"
										/>
									</div>
									<div className="col ps-3">
										<div className="name">Nicolas Detournay</div>
										<div className="comment">
											Creation Ipsum is simply dummy text of the printing and
											typesetting industry. Creation Ipsum is simply dummy text
											of the printing and typesetting industry.
										</div>
										<div className="date">06 Feb 2023, 09:04 PM</div>
									</div>
								</div>

								<div className="type-message row g-0 align-items-center">
									<div className="col-auto">
										<div className="line"></div>
									</div>
									<div className="col">
										<textarea name="comment" placeholder={textPH}></textarea>
									</div>
									<div className="col-auto d-flex align-items-center">
										<a href="#" className="btn-icn show-icons">
											<img
												alt="happy icon"
												src="/assets/images/icons/happy.svg"
											/>
										</a>
										<button className="cl-btn has-fly">
											<T s="Send" />
										</button>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</RenderInModal>
	);
};

export default UploadModal;
