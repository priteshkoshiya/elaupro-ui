import { useParams } from "react-router";
import T from "../../../libs/translate/Component";
import Table from "./Table";
import { useSelector } from "react-redux";

/*
  Bill Of material section under the overview table
 */

export default function BillOfMaterial() {
	const { project_id } = useParams();
	const { active_project = {} } = useSelector((s) => s);

	// when "Export" link is clicked - download using fetch API
	const onExportLinkClicked = async (e) => {
		e.preventDefault(); // prevent link from being submitted
		const url = `/api/v1/${project_id}/bof/csv`;
		const r = await fetch(url);
		const blob = await r.blob();
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);

		// download file
		let fileName = "Bill Of Material.csv";
		if (active_project?.name) {
			fileName = `${active_project.name} - ${fileName}`;
		}
		a.setAttribute("download", fileName);
		a.click();
	};

	return (
		<>
			<div className="d-flex justify-content-between mb-3">
				<h3 className="fw-black">
					<T s="Bill Of Material" />
				</h3>
				<a
					onClick={onExportLinkClicked}
					href={`/api/v1/${project_id}/bof/csv`}
					target="_blank"
					className="cl-btn c-transp c-dark-3 s-sm has-expr"
				>
					<T s="Export" />
				</a>
			</div>
			<div className="cl-card">
				<h3 className="fw-bold">
					<T s="Panel Devices" />
				</h3>
				<hr />
				<Table projectId={project_id} />
			</div>
		</>
	);
}
