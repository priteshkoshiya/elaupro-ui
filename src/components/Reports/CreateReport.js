"use strict";

/**
 * Modal to create a new report from project
 * The user can choose between types and add a note
 * An ajax call is done on submit, then a reload is triggered to
 * simulate a form submit.
 */

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import T from "../../libs/translate/Component";
import t from "../../libs/translate/function";

const CreateReport = () => {
	const { project_id } = useParams();

	// variables to bind to input values
	const [submitTxt, setSubmitTxt] = useState("");
	const [type, setType] = useState("");
	const [format, setFormat] = useState("PDF");
	const [note, setNote] = useState("");

	useEffect(() => {
		t("Save").then(setSubmitTxt);
		t("Overview").then(setType);
	}, []);

	// submit button pressed
	async function createNewReport() {
		// notify user that request has been sent
		setSubmitTxt(await t("Saving..."));

		// build POST query with content
		const postBody = {
			type: type,
			format: format,
			note: note == "" ? await t("No Note") : note,
		};
		const postHeaders = {
			Accept: "application/json",
			"Content-Type": "application/json",
		};

		// create new report
		const res = await fetch(`/api/v1/${project_id}/reports/`, {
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
				errorMessage = await t("You are not allowed to create reports");
				break;
		}

		toast.error(errorMessage);

		// change back submit text just in case
		setSubmitTxt(await t("Save"));
	}

	return (
		<>
			<h3 className="fw-bold txt-color-dark-1 mb-4">
				<T s="Create Report" />
			</h3>
			<div>
				<div className="mb-4">
					<label htmlFor="inp-reptype" className="h5 fw-medium mb-2">
						<T s="Report Type" />
					</label>
					<select
						onChange={(e) => setType(e.target[e.target.value - 1].innerHTML)}
						className="form-select"
						name="reptype"
						id="inp-reptype"
					>
						<option value="1" selected>
							<T s="Overview" />
						</option>
						<option value="2">
							<T s="Input List" />
						</option>
						<option value="3">
							<T s="Output List" />
						</option>
						<option value="4">
							<T s="Schematic List" />
						</option>
					</select>
				</div>
				<div className="mb-4">
					<label htmlFor="inp-repformat" className="h5 fw-medium mb-2">
						<T s="Format" />
					</label>
					<select
						onChange={(e) => setFormat(e.target[e.target.value - 1].innerHTML)}
						className="form-select"
						name="repformat"
						id="inp-repformat"
					>
						<option value="1" selected>
							PDF
						</option>
					</select>
				</div>
				<div className="mb-4">
					<label htmlFor="inp-repnote" className="h5 fw-medium mb-2">
						<T s="Note" />
					</label>
					<textarea
						onChange={(e) => {
							setNote(e.target.value);
						}}
						name="repnote"
						className="form-control"
						id="inp-repnote"
					></textarea>
				</div>
				<div>
					<button onClick={createNewReport} className="cl-btn w-100">
						{submitTxt}
					</button>
				</div>
			</div>
		</>
	);
};

export default CreateReport;
