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
 * This component is the modal for editing Modbus TCP protocol
 * Field mapping:
 * - ip: Server IP Address (e.g., "192.168.1.10")
 * - port: Modbus TCP Port (default: 502)
 * - sendCycle: Poll Interval in seconds (e.g., 30)
 * - address, communicationProtocol, dateTimeGroupAddress: not used
 */
export default function ModbusTCPProtocolModal({ protocolId, modalType, closeModal }) {
	const { buildings = [] } = useSelector((select) => select);
	const { building_id = "*", project_id = "*" } = useParams();

	// to update building after changing protocol
	const dispatch = useDispatch();

	// search current building
	const [building, setBuilding] = useState(undefined);
	useEffect(() => {
		setBuilding(buildings.find((build) => build._id === building_id));
	}, [buildings, building_id]);

	// default values for Modbus TCP protocol
	// Field mapping:
	// - displayName: Custom display name (e.g., "Huawei Inverter", "EV Charger")
	// - ip: Server IP Address
	// - port: Modbus TCP Port (default 502)
	// - sendCycle: Poll Interval in seconds
	const defaultProtocol = {
		name: "Modbus TCP",
		displayName: "",
		ip: "",
		port: "502",
		address: "",
		communicationProtocol: "",
		dateTimeGroupAddress: "",
		sendCycle: "30",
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

	// save button on edit protocol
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
				show={modalType}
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
							<T s="Edit" /> <T s="Modbus TCP Protocol" />
						</h3>

						{/* Display Name - Outside of section */}
						<div className="mb-4">
							<label className="h6 fw-medium mb-2">
								<T s="Display Name" />
							</label>
							<input
								onChange={(e) => {
									setProtocol({ ...protocol, displayName: e.target.value });
								}}
								value={protocol.displayName || ""}
								type="text"
								className="form-control"
								style={{ backgroundColor: 'white' }}
								placeholder="e.g., Huawei Inverter, EV Charger"
							/>
							<small className="text-muted">
								<T s="Optional: Custom name to identify this Modbus server" />
							</small>
						</div>

						{/* Modbus TCP Server Section */}
						<div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
							<h5 className="fw-bold mb-3">
								<T s="Modbus TCP Server" />
							</h5>

							{/* Server IP Address */}
							<div className="mb-3">
								<label className="h6 fw-medium mb-2">
									<T s="Server IP Address" />
								</label>
								<input
									onChange={(e) => {
										setProtocol({ ...protocol, ip: e.target.value });
									}}
									value={protocol.ip || ""}
									type="text"
									className="form-control"
									style={{ backgroundColor: 'white' }}
									placeholder="192.168.1.10"
								/>
								<small className="text-muted">
									<T s="IP address of the Modbus TCP server" />
								</small>
							</div>

							{/* Port and Poll Interval on same row */}
							<div className="row">
								<div className="col-md-6">
									<div className="mb-3">
										<label className="h6 fw-medium mb-2">
											<T s="Modbus TCP Port" />
										</label>
										<input
											onChange={(e) => {
												setProtocol({ ...protocol, port: e.target.value });
											}}
											value={protocol.port || "502"}
											type="text"
											className="form-control"
											style={{ backgroundColor: 'white' }}
											placeholder="502"
										/>
										<small className="text-muted">
											<T s="Default port is 502" />
										</small>
									</div>
								</div>
								<div className="col-md-6">
									<div className="mb-3">
										<label className="h6 fw-medium mb-2">
											<T s="Poll Interval (seconds)" />
										</label>
										<input
											onChange={(e) => {
												setProtocol({ ...protocol, sendCycle: e.target.value });
											}}
											value={protocol.sendCycle || "30"}
											type="text"
											className="form-control"
											style={{ backgroundColor: 'white' }}
											placeholder="30"
										/>
										<small className="text-muted">
											<T s="How often to poll the Modbus server (in seconds)" />
										</small>
									</div>
								</div>
							</div>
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
