import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { useParams } from "react-router";
import T from "../../../libs/translate/Component";
import { Modal } from "react-bootstrap";
import ReactSelect from "react-select";
import { addMobileProtocolAPI, updateMobileProtocolAPI } from "../../../api";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { updateBuilding } from "../../../reducers/buildings";

/**
 * This component is the modal that allows you to add or edit a KNX/Virtual/Modbus TCP protocol
 * For Home Assistant and other specific protocols, use their dedicated modals
 * protocolId -> protocol to edit (string | undefined)
 * modalType -> "": no modal, "edit": edit protocol, "add": new protocol
 * closeModal -> will be called when modal needs to be closed (function)
 * isSuperAdmin -> whether current user is superAdmin (boolean)
 */
export default function ProtocolModal({ protocolId, modalType, closeModal, isSuperAdmin }) {
	const { buildings = [] } = useSelector((select) => select);
	const { building_id = "*", project_id = "*" } = useParams();

	// to update building after changing protocol
	const dispatch = useDispatch();

	// search current building
	const [building, setBuilding] = useState(undefined);
	useEffect(() => {
		setBuilding(buildings.find((build) => build._id === building_id));
	}, [buildings, building_id]);

	// default values of new protocol
	// Name will be set dynamically based on available protocols
	const defaultProtocol = {
		name: "",
		communicationProtocol: "TunnelUDP",
		ip: "",
		port: "",
		address: "",
		dateTimeGroupAddress: "",
		sendCycle: undefined,
	};

	// search for protocol in building if needed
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

	// get protocol data from backend configs/protocols.json file
	const [jsonProtocols, setJsonProtocols] = useState([]);
	useEffect(() => {
		fetch("/api/v1/configs/protocols")
			.then((r) => r.json())
			.then(({ data }) => setJsonProtocols(data));
	}, []);

	// Communication protocol select input options (TunnelUDP, Multicast, etc.)
	const [communicationProtocolOptions, setCommunicationProtocolOptions] = useState([]);
	useEffect(() => {
		setCommunicationProtocolOptions(
			jsonProtocols
				.filter((prot) => prot.isCommunicationProtocol)
				.map((prot) => ({ label: prot.name, value: prot.name })),
		);
	}, [jsonProtocols]);

	// Protocol type select options (KNX, Virtual, Modbus TCP)
	// Filter based on isAddable property and user role
	const [protocolTypeOptions, setProtocolTypeOptions] = useState([]);
	useEffect(() => {
		setProtocolTypeOptions(
			jsonProtocols
				.filter((prot) => {
					// Skip communication protocols
					if (prot.isCommunicationProtocol) return false;

					// SuperAdmins can see all protocols
					if (isSuperAdmin) return true;

					// Regular users can only see protocols with isAddable: true
					return prot.isAddable === true;
				})
				.map((prot) => ({
					label: prot.description || prot.name,
					value: prot.name
				})),
		);
	}, [jsonProtocols, isSuperAdmin]);

	// Set default protocol name to first available option when adding new protocol
	useEffect(() => {
		if (!protocolId && protocolTypeOptions.length > 0 && !protocol.name) {
			setProtocol(prev => ({
				...prev,
				name: protocolTypeOptions[0].value
			}));
		}
	}, [protocolTypeOptions, protocolId]);

	// Set protocol-specific defaults when protocol type changes
	useEffect(() => {
		if (!protocolId && protocol.name === "Modbus TCP") {
			// Set Modbus TCP default values
			setProtocol(prev => ({
				...prev,
				port: "502",
				sendCycle: "30"
			}));
		}
	}, [protocol.name, protocolId]);

	// save button on new protocol
	async function addNewProtocol() {
		try {
			const { error, data, message } = await addMobileProtocolAPI(
				project_id,
				building_id,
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

	// do we edit or add a new protocol?
	const [isNew, setIsNew] = useState(true);
	useEffect(() => {
		setIsNew(modalType !== "edit");
	}, [modalType]);

	// save button pressed
	async function onSave() {
		if (isNew) {
			addNewProtocol();
		} else {
			updateProtocol();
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
							{isNew ? <T s="Add" /> : <T s="Edit" />} <T s="Protocol" />
							{!isNew && protocol.name && ` - ${protocol.name}`}
						</h3>

						{isNew ? (
							// Add Protocol Modal - Only select protocol type
							<>
								<div className="mb-4">
									<label className="h5 fw-medium mb-2">
										<T s="Protocol Type" />
									</label>
									<ReactSelect
										value={{
											label: protocolTypeOptions.find(opt => opt.value === protocol.name)?.label || protocol.name,
											value: protocol.name,
										}}
										options={protocolTypeOptions}
										onChange={({ value }) =>
											setProtocol({ ...protocol, name: value })
										}
									/>
								</div>
								<p className="text-muted small mb-4">
									<T s="You can configure the protocol settings after creation using the Edit button." />
								</p>
								<div className="mt-4">
									<button onClick={onSave} className="cl-btn w-100">
										<T s="Create Protocol" />
									</button>
								</div>
							</>
						) : (
							// Edit Protocol Modal - Full configuration
							<>
								{/* KNX/IP Interface Section */}
								<div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
									<h5 className="fw-bold mb-3">
										<T s="KNX/IP Interface" />
									</h5>

									{/* IP Address */}
									<div className="mb-3">
										<label className="h6 fw-medium mb-2">
											<T s="IP" /> <T s="Address" />
										</label>
										<input
											onChange={(e) => {
												setProtocol({ ...protocol, ip: e.target.value });
											}}
											defaultValue={protocol.ip}
											type="text"
											className="form-control"
											style={{ backgroundColor: 'white' }}
										/>
									</div>

									{/* Port and Individual Address on same row */}
									<div className="row">
										<div className="col-md-6">
											<div className="mb-3">
												<label className="h6 fw-medium mb-2">
													<T s="Port" />
												</label>
												<input
													onChange={(e) => {
														setProtocol({ ...protocol, port: e.target.value });
													}}
													defaultValue={protocol.port}
													type="text"
													className="form-control"
													style={{ backgroundColor: 'white' }}
												/>
											</div>
										</div>
										<div className="col-md-6">
											<div className="mb-3">
												<label className="h6 fw-medium mb-2">
													<T s="Individual Address" />
												</label>
												<input
													onChange={(e) => {
														setProtocol({ ...protocol, address: e.target.value });
													}}
													defaultValue={protocol.address}
													type="text"
													className="form-control"
													style={{ backgroundColor: 'white' }}
												/>
											</div>
										</div>
									</div>

									{/* Communication Protocol */}
									<div className="mb-3">
										<label className="h6 fw-medium mb-2">
											<T s="Communication Protocol" />
										</label>
										<ReactSelect
											value={{
												label: protocol.communicationProtocol ?? "TunnelUDP",
												value: protocol.communicationProtocol ?? "TunnelUDP",
											}}
											options={communicationProtocolOptions}
											onChange={({ value }) =>
												setProtocol({ ...protocol, communicationProtocol: value })
											}
										/>
									</div>
								</div>

								{/* Bus Date/Time Section */}
								<div className="mb-4 p-3" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
									<h5 className="fw-bold mb-3">
										<T s="Bus Date/Time" />
									</h5>

									<div className="row">
										<div className="col-md-6">
											<div className="mb-3">
												<label className="h6 fw-medium mb-2">
													<T s="Date/Time Group Address" />
												</label>
												<input
													onChange={(e) => {
														setProtocol({
															...protocol,
															dateTimeGroupAddress: e.target.value,
														});
													}}
													defaultValue={protocol.dateTimeGroupAddress}
													type="text"
													className="form-control"
													style={{ backgroundColor: 'white' }}
												/>
											</div>
										</div>
										<div className="col-md-6">
											<div className="mb-3">
												<label className="h6 fw-medium mb-2">
													<T s="Send Cycle (s)" />
												</label>
												<input
													onChange={(e) => {
														setProtocol({ ...protocol, sendCycle: e.target.value });
													}}
													defaultValue={protocol.sendCycle}
													type="text"
													className="form-control"
													style={{ backgroundColor: 'white' }}
												/>
											</div>
										</div>
									</div>

									<small className="text-muted">
										<T s="The server will send the current date and time to the KNX bus on the specified group address every" />{' '}
										{protocol.sendCycle || 'X'}{' '}
										<T s="seconds" />
									</small>
								</div>

								<div className="mt-4">
									<button onClick={onSave} className="cl-btn w-100">
										<T s="Save" />
									</button>
								</div>
							</>
						)}
					</div>
				</div>
			</Modal>
		</>
	);
}
