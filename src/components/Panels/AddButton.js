import { useState, useMemo } from "react";
import T from "../../libs/translate/Component";
import { Modal } from "react-bootstrap";
import ReactSelect from "react-select";
import { toast } from "react-toastify";
import { useParams } from "react-router";
import { updateBuilding } from "../../reducers/buildings";
import { useDispatch, useSelector } from "react-redux";
import { addPanelDeviceExtAPI, updatePanelDeviceExtAPI } from "../../api";

// svg inside add button
function AddSvg() {
	return (
		<svg
			width="15"
			height="15"
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M6 12H18"
				stroke="#292D32"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path
				d="M12 18V6"
				stroke="#292D32"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	);
}

function EditExtensionsModal({
	editExtension,
	setEditExtension,
	deviceId,
	masterModule,
}) {
	const { buildings = [], masterExtensions = [] } = useSelector((s) => s);

	const dispatch = useDispatch();

	const { project_id = "*", building_id = "*" } = useParams();
	const device_id = deviceId;

	const building = useMemo(
		() => buildings.find((f) => f._id === building_id),
		[buildings, building_id],
	);

	const freeUnits = useMemo(() => {
		if (!building?.panelDevices) {
			return {
				error: "Data error",
			};
		}

		//Calculating units of panel modules
		const panelModules = building.panelDevices.filter(
			(f) => f.panelId === masterModule?.panelId,
		);
		const panelUnits =
			(masterModule?.panel?.rows || 0) * (masterModule?.panel?.units || 0);
		const r = {
			freeUnitsOnPanel: panelUnits,
			freeUnitsInRow: 0,
			extensionsCount: 0,
			switch10AChannels: 8,
			totalChannels: 0,
			error: "",
		};

		// get total channel count of master module + extensions
		r.totalChannels += masterModule.channels.length;
		for (const channelCount of [].concat(
			...masterModule.extensions.map((e) => e.channels.length),
		)) {
			r.totalChannels += channelCount;
		}

		const {
			extSize = 0,
			extCount = 0,
			switch10groupChannelsCount = 0,
		} = masterModule;
		r.switch10AChannels += switch10groupChannelsCount;
		r.extensionsCount = extCount;

		r.freeUnitsOnPanel = panelModules.reduce((a, c) => {
			a -= (c?.formatted?.size || 0) + c?.extSize || 0;
			return a;
		}, panelUnits);

		if (editExtension) {
			r.extensionsCount += editExtension?.extensions || 1;
			r.freeUnitsOnPanel -= editExtension?.size || 0;
			if (editExtension?.group === "switch10A") {
				r.switch10AChannels += editExtension?.numberOfChannels || 100;
			}
		}
		const unitsInRow = masterModule?.panel?.units || 0;
		r.freeUnitsInRow =
			unitsInRow -
			(masterModule?.extSize || 0) -
			(masterModule?.formatted?.size || 0) -
			(editExtension?.size || 0);
		if (r.freeUnitsOnPanel < 0) {
			r.error = `No free units on panel ${panelUnits - r.freeUnitsOnPanel}/${panelUnits}`;
		}
		if (r.freeUnitsInRow < 0) {
			r.error = `No free units in row ${unitsInRow - r.freeUnitsInRow}/${unitsInRow}`;
		}
		if (r.extensionsCount > 8) {
			r.error = `Extension count ${r.extensionsCount}/8`;
		}
		if (r.switch10AChannels > 40) {
			r.error = `Switch 10A channels count ${r.switch10AChannels}/40`;
		}
		if (r.switch10AChannels > 40) {
			r.error = `Switch 10A channels count ${r.switch10AChannels}/40`;
		}
		if (r.totalChannels > 72) {
			r.error = `Total channel count ${r.totalChannels}/72`;
		}
		return r;
	}, [masterModule, building, editExtension]);

	const masterExtensionsOptions = useMemo(() => {
		return masterExtensions
			.filter((m) => m.active === true)
			.map((m) => ({
				...m,
				label: `${m.reference} ${m.description}`,
				value: m.reference,
			}));
	}, [masterExtensions]);

	const onSaveExtension = async () => {
		if (freeUnits.error) {
			toast.error(freeUnits.error);
			return;
		}
		editExtension.channels = editExtension.channelsName
			.split(",")
			.map((name) => ({ name }));
		try {
			const { data, error } = !editExtension._id
				? await addPanelDeviceExtAPI(
						project_id,
						building_id,
						device_id,
						editExtension,
					)
				: await updatePanelDeviceExtAPI(
						project_id,
						building_id,
						device_id,
						data._id,
						editExtension,
					);

			if (error) {
				toast.error(error);
			} else {
				dispatch(updateBuilding(data));
			}
			setEditExtension();
		} catch (e) {
			toast.error(e.message);
		}
	};

	return (
		<>
			<Modal
				show={Boolean(editExtension)}
				dialogClassName={"modal-dialog-centered"}
				className={"modal-form"}
			>
				<button
					type="button"
					className="cl-btn-close btn-icn"
					onClick={() => setEditExtension(null)}
					aria-label="Close"
				>
					<img src="/assets/images/icons/modal-close.svg" />
				</button>
				<div className="modal-body">
					<h3 className="fw-bold txt-color-dark-1 mb-4">
						<T s="Add an extension" />
					</h3>
					<ReactSelect
						options={masterExtensionsOptions}
						className="mb-2"
						value={editExtension}
						onChange={(d) => setEditExtension(d)}
					/>
					<div
						className={`${!freeUnits.error ? "text-success" : "text-danger"} mb-2`}
					>
						{freeUnits.error}
					</div>
					<div>
						<button
							className="cl-btn w-100"
							disabled={freeUnits.error}
							onClick={onSaveExtension}
						>
							<T s="Save" />
						</button>
					</div>
				</div>
			</Modal>
		</>
	);
}

// button to add extensions in MSA-810 row
export default function AddButton({ deviceId, masterModule }) {
	const [editExtension, setEditExtension] = useState(null);

	const onClick = () => {
		setEditExtension(true);
	};

	return (
		<>
			<div
				class=""
				onClick={onClick}
				className="size-30 bord-circle ms-2 w-100 h-100 d-flex align-items-center"
				role="button"
			>
				<AddSvg />
				<T s="Add extension" />
			</div>
			<EditExtensionsModal
				masterModule={masterModule}
				deviceId={deviceId}
				editExtension={editExtension}
				setEditExtension={setEditExtension}
			/>
		</>
	);
}
