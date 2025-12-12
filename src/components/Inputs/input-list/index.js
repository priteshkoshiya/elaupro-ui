import { useMemo, useState, useEffect } from "react";
import ReactTable from "../../ReactTable";
import * as _ from "lodash";
import defaultColumns from "./defaultColumns";

export default function InputList({
	rooms = [],
	devices = [],
	onDrop,
	inputs = [],
	outputDevices = [],
	inputFunctions = [],
	onDisconnect,
	saveInput,
	building,
}) {
	const actions = ["Short", "Long", "Short/Long"];
	const actionOptions = actions.map((value) => ({ value, label: value }));

	const [allRooms, setAllRooms] = useState([]);
	useEffect(() => {
		const areas = building?.areas ?? [];
		let roomsLocal = [].concat(...areas.map((area) => area.rooms));
		roomsLocal = roomsLocal.concat({
			_id: "Extensions",
			name: "Panel Devices",
		});
		setAllRooms(roomsLocal);
	}, [building]);

	const functionOptions = useMemo(
		() =>
			inputFunctions.map(({ id: value, name: label }) => ({ value, label })),
		[inputFunctions],
	);

	const inputFormatted = useMemo(() => {
		return _.cloneDeep(inputs).map((inp) => {
			const od = outputDevices.find((f) => f._id === inp.outputDeviceId); //
			if (inp.actionId) {
				inp.actionId = { value: inp.actionId, label: inp.actionId };
				inp.functionId =
					functionOptions?.find((f) => f.value === inp.functionId) ?? {};
			}
			if (inp.outputDeviceId) {
				if (od) {
					inp.compatibleInputFunction =
						od.functionFormatted.compatibleInputFunction;
					const room = allRooms.find(({ _id }) => od.roomId === _id) || {};
					inp.description = inp.description
						? inp.description
						: room?.name + " - " + od?.name;
					if (!inp.actionId && od?.functionFormatted?.defaultAction) {
						inp.actionId = {
							value: od.functionFormatted.defaultAction,
							label: od.functionFormatted.defaultAction,
						};
					}
					if (!inp.functionId && od?.functionFormatted?.defaultInputFunction) {
						inp.functionId = functionOptions.find(
							(f) => f.value === od?.functionFormatted?.defaultInputFunction,
						);
					}
				}
			}

			return inp;
		});
	}, [inputs, rooms, outputDevices, allRooms]);

	const [editedInputId, setEditedInputId] = useState("");

	const onSelectChange = (_id, field, value) => {
		const data = {
			_id,
			[field]: value?.value || 0,
		};

		saveInput(_id, data);
	};

	const onEditDescription = (_id, description) => {
		const data = {
			_id,
			description,
		};
		saveInput(_id, data);
	};

	const [columns, setColumns] = useState([]);
	useEffect(() => {
		defaultColumns({
			actionOptions,
			functionOptions,
			onSelectChange,
			onDisconnect,
			onEditDescription,
			onDrop,
			editedInputId,
			setEditedInputId,
		}).then(setColumns);
	}, [editedInputId, functionOptions]);

	return (
		<div
			style={{
				height: "81vh",
				overflow: "scroll",
			}}
			className="col-xl-9 col-12"
		>
			{rooms
				.concat([{ _id: "Extensions", name: "Panel Devices" }])
				.map((room, indexMap) => {
					const dev = devices.filter((f) => f.roomId === room._id);
					if (dev.length === 0) {
						return <></>;
					}
					return (
						<div className="cl-collapse c-transp mb-4" key={indexMap}>
							<div
								className="cl-collp-head row g-0"
								data-bs-toggle="collapse"
								data-bs-target={`#cl-collp-mroom-${room._id}`}
								aria-expanded="true"
							>
								<div className="col">
									<h4 className="fw-bold">{room.name}</h4>
								</div>
								<div className="col-auto ps-4">
									<img
										src="/assets/images/icons/collp-arrow-up.svg"
										className="cl-collp-arrow"
									/>
								</div>
							</div>
							<div className="collapse show" id={`cl-collp-mroom-${room._id}`}>
								<div className="cl-collp-body">
									{dev.map((device) => {
										let inp =
											inputFormatted.filter(
												(f) => f.inputDeviceId === device._id,
											) ?? [];

										// add fields for indexing and neighbor managment
										function handleNeighbors(inputs) {
											// return value
											const ret = [];

											// index to the laeft of input tables
											let index = 0;

											for (const input of inputs) {
												// skip those that are neighbor of valid input
												if (
													input.neighborOf &&
													inputs.find(
														(i) => String(i._id) === String(input.neighborOf),
													)
												) {
													continue;
												}

												index++;

												// top of input stack
												const top = { ...input, index, canAdd: false };

												// default value === notmal index and possibility to add
												ret.push(top);
												const isShort = top.actionId?.value === "Short";
												const isLong = top.actionId?.value === "Long";

												// skip those that are not "Short" nor "Long"
												if (!isShort && !isLong) {
													continue;
												}

												// find all added row to current row
												const neighbors = inputs.filter(
													(inputLocal) =>
														String(inputLocal.neighborOf) === String(top._id),
												);

												// if no neighbor - you can add one
												top["canAdd"] = neighbors.length === 0;

												// add neighbors just after top input of stack
												ret.push(
													...neighbors.map((n) => ({
														...n,
														canAdd: false,
														index,
													})),
												);
											}

											return ret;
										}

										inp.sort((a, b) => a.channelIndex - b.channelIndex);
										inp = handleNeighbors(inp);

										// text to put after extension reference
										let nameSuffix = "";

										// if it is an extensions
										if (room._id === "Extensions") {
											const panelDeviceExtensionId = device._id;
											const panelDevices = (building.panelDevices ?? []).filter(
												(panelDevice) => panelDevice.reference === "MSA-810",
											);

											// index of panel device parent of extension
											const panelDeviceIndex = panelDevices.findIndex(
												(panelDevice) =>
													panelDevice.extensions.find(
														(extension) =>
															extension._id === panelDeviceExtensionId,
													),
											);

											// index of child extension
											let extensionIndex = -1;

											if (panelDeviceIndex !== -1) {
												extensionIndex = panelDevices[
													panelDeviceIndex
												].extensions.findIndex(
													(extension) =>
														extension._id === panelDeviceExtensionId,
												);
											}

											if (extensionIndex !== -1 && panelDeviceIndex !== -1) {
												// build text from indexes
												const no = `${panelDeviceIndex + 1}.${extensionIndex + 1}`;
												nameSuffix += `- Extension ${no}`;

												// description of extension
												const description =
													panelDevices[panelDeviceIndex]?.extensions?.[
														extensionIndex
													]?.extref?.description;

												// add extension after indexes
												if (description) {
													nameSuffix += ` - ${description}`;
												}
											}
										}

										return (
											<div className="cl-collapse mb-4" key={device._id}>
												<div
													className="cl-collp-head row g-0"
													data-bs-toggle="collapse"
													data-bs-target={`#cl-collp-${device._id}`}
													aria-expanded="true"
												>
													<div className="col">
														<div className="row align-items-center">
															<div className="col">
																<h4 className="fw-bold txt-color-dark-1">
																	{device.name} {nameSuffix}
																</h4>
															</div>
															<div className="col-auto">
																<h5 className="fw-medium txt-color-dark-4">
																	{device.description}
																</h5>
															</div>
															<div className="col-auto">
																<h5 className="fw-medium txt-color-dark-4">
																	{device.tag}
																</h5>
															</div>
														</div>
													</div>
													<div className="col-auto ps-4">
														<img
															src="/assets/images/icons/collp-arrow-up.svg"
															className="cl-collp-arrow"
														/>
													</div>
												</div>
												<div
													className="collapse show"
													id={`cl-collp-${device._id}`}
												>
													<div className="cl-collp-body hr-top">
														<ReactTable
															data={inp}
															columns={columns}
															style={{ width: "auto" }}
															onDrop={onDrop}
														/>
													</div>
												</div>
											</div>
										);
									})}
								</div>
							</div>
						</div>
					);
				})}
		</div>
	);
}
