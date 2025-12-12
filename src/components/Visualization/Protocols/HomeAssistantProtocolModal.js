import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { useParams } from "react-router";
import T from "../../../libs/translate/Component";
import { Modal } from "react-bootstrap";
import { updateMobileProtocolAPI } from "../../../api";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { updateBuilding } from "../../../reducers/buildings";

/**
 * Modal for editing Home Assistant protocol configuration
 * protocolId -> protocol to edit (string)
 * modalType -> "edit" to show modal, "" to hide
 * closeModal -> callback when modal needs to be closed
 */
export default function HomeAssistantProtocolModal({ protocolId, modalType, closeModal }) {
	const { buildings = [] } = useSelector((select) => select);
	const { building_id = "*", project_id = "*" } = useParams();

	// to update building after changing protocol
	const dispatch = useDispatch();

	// search current building
	const [building, setBuilding] = useState(undefined);
	useEffect(() => {
		setBuilding(buildings.find((build) => build._id === building_id));
	}, [buildings, building_id]);

	// default values for Home Assistant protocol
	// Field mapping for export compatibility:
	// - ip: Home Assistant URL (e.g., "http://192.168.1.100:8123")
	// - address: API Token (long-lived access token)
	// - port, communicationProtocol, dateTimeGroupAddress, sendCycle: not used
	const defaultProtocol = {
		name: "HOME ASSISTANT",
		ip: "",           // Home Assistant URL
		port: "",         // Not used for Home Assistant
		address: "",      // API Token stored here for export compatibility
		communicationProtocol: "",
		dateTimeGroupAddress: "",
		sendCycle: undefined,
	};

	// search for protocol in building
	const [protocol, setProtocol] = useState(defaultProtocol);
	useEffect(() => {
		if (protocolId) {
			setProtocol(
				building?.protocols?.find((prot) => prot._id === protocolId) ??
					defaultProtocol,
			);
		} else {
			setProtocol(defaultProtocol);
		}
	}, [building, protocolId]);

	// save button handler
	async function updateProtocol() {
		try {
			const { error, data, message } = await updateMobileProtocolAPI(
				project_id,
				building_id,
				protocolId,
				protocol,
			);
			if (error) {
				return toast.error(message || error);
			} else {
				dispatch(updateBuilding(data));
				closeModal();
			}
		} catch (err) {
			toast.error(err.message);
		}
	}

	return (
		<>
			<Modal
				show={modalType === "edit"}
				dialogClassName={"modal-dialog-centered"}
				className={"modal-form"}
			>
				<button
					type="button"
					className="cl-btn-close btn-icn"
					data-bs-dismiss="modal"
					aria-label="Close"
					onClick={closeModal}
				>
					<img src="/assets/images/icons/modal-close.svg" />
				</button>
				<div className="modal-content">
					<div className="modal-body">
						<h3 className="fw-bold txt-color-dark-1 mb-4">
							<T s="Edit" /> <T s="Home Assistant Protocol" />
						</h3>

						<div className="mb-4">
							<label className="h5 fw-medium mb-2">
								<T s="Home Assistant URL" />
							</label>
							<input
								onChange={(e) => {
									setProtocol({ ...protocol, ip: e.target.value });
								}}
								value={protocol.ip || ""}
								type="text"
								className="form-control"
								placeholder="http://192.168.1.100:8123 or https://homeassistant.local:8123"
							/>
							<small className="text-muted">
								<T s="Full URL including protocol (http:// or https://) and port" />
							</small>
						</div>

						<div className="mb-4">
							<label className="h5 fw-medium mb-2">
								<T s="API Token" />
							</label>
							<input
								onChange={(e) => {
									setProtocol({ ...protocol, address: e.target.value });
								}}
								value={protocol.address || ""}
								type="password"
								className="form-control"
								placeholder="Long-lived access token"
							/>
							<small className="text-muted">
								<T s="Generate a long-lived access token from Home Assistant Settings" />
							</small>
						</div>

						<div className="mt-4">
							<button onClick={updateProtocol} className="cl-btn w-100">
								<T s="Save" />
							</button>
						</div>
					</div>
				</div>
			</Modal>
		</>
	);
}
