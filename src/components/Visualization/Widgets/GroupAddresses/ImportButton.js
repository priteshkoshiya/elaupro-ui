import { toast } from "react-toastify";
import { useRef, useState, useEffect } from "react";
import T from "../../../../libs/translate/Component";

// Button to import new xml file for group address
export default function ImportButton({ buildingId, refreshData }) {
	// xml has been loaded, send it to server
	async function importGa(fileContent) {
		// fetch post params
		const postHeaders = {
			Accept: "application/json",
			"Content-Type": "application/json",
		};
		const postBody = { xml: fileContent };

		// import xml to project building
		const r = await fetch("/api/v1/group-address/import/" + buildingId, {
			method: "POST",
			body: JSON.stringify(postBody),
			headers: postHeaders,
		});

		// error
		if (!r.ok) {
			toast.error("Error importing group addresses: " + (await r.text()));
			return;
		}

		// success
		toast.success("Group addresses imported successfully");

		// refresh treeview with new data
		refreshData(buildingId);
	}

	// ref of <input> for xml file
	const inputRef = useRef(null);

	// content of loaded file
	const [xmlContent, setXmlContent] = useState("");
	// if loaded, send it to server
	useEffect(() => {
		if (xmlContent) {
			importGa(xmlContent);
		}
	}, [xmlContent]);

	// opens file dialog then sets xml file content to state var
	function openXML(event) {
		// Add an event listener for when a file is selected
		const file = event.target.files[0];
		if (file) {
			// Create a new FileReader object
			const reader = new FileReader();

			// Set up the onload event handler
			reader.onload = function (e) {
				const fileContent = e.target.result;
				setXmlContent(fileContent);
			};

			// Start reading the file as text
			reader.readAsText(file);
		}
	}

	return (
		<div
			role="button"
			className="a cl-btn c-transp c-dark-3 s-sm has-expr"
			onClick={() => inputRef.current.click()}
		>
			<input
				className="d-none"
				type="file"
				ref={inputRef}
				accept=".xml,application/xml"
				onChange={openXML}
			/>
			<T s="Import Addresses" />
		</div>
	);
}
