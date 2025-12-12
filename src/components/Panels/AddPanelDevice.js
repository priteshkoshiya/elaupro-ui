import T from "../../libs/translate/Component";
import { useState } from "react";
import { Modal } from "react-bootstrap";
import ReactSelect from "react-select";

/*
 * This is the button + modal to add a device to a panel
 */

export default function AddPanelDevice({
	deviceOptions,
	onAddPanelDevice,
	disabled = false,
	changeDeviceRef,
	panelId,
}) {
	const [showModal, setShowModal] = useState(false);
	const [selectValue, setSelectValue] = useState("");

	// submit button clicked
	async function save() {
		// add empty panel device, get new building value
		const building = await onAddPanelDevice(panelId);

		// find new panel device
		const panelDevices = building.panelDevices.filter(
			(d) => d.panelId === panelId,
		);

		// not supposed to happen
		if (panelDevices.length === 0) {
			return;
		}

		// last panel device of panel is th enew one
		const newDeviceId = panelDevices[panelDevices.length - 1]._id;

		// change device ref to select value
		await changeDeviceRef(newDeviceId, selectValue);
		setShowModal(false);
	}

	return (
		<>
			<button
				disabled={disabled}
				className="btn cl-btn has-plus s-sm"
				onClick={() => setShowModal(true)}
			>
				<T s="Add Device" />
			</button>
			<Modal
				show={showModal}
				dialogClassName={"modal-dialog-centered"}
				className={"modal-form"}
			>
				<button
					type="button"
					className="cl-btn-close btn-icn"
					onClick={() => setShowModal(false)}
					aria-label="Close"
				>
					<img src="/assets/images/icons/modal-close.svg" />
				</button>
				<div className="modal-body">
					<h3 className="fw-bold txt-color-dark-1 mb-4">
						<T s="Add a Device" />
					</h3>
					<div className="mb-4">
						<label htmlFor="inp-pnloc" className="h5 fw-medium mb-2">
							<T s="Reference" />
						</label>
						<ReactSelect
							onChange={(obj) => setSelectValue(obj.value)}
							options={deviceOptions
								.filter((o) => o.active === true)
								.map((o) => ({
									...o,
									// add description to select options
									label: `${o.label} ${o.description}`,
								}))
							}
							name={"reference"}
						/>
					</div>
					<div>
						<button onClick={save} className="cl-btn w-100 has-plus">
							<T s="Add" />
						</button>
					</div>
				</div>
			</Modal>
		</>
	);
}
