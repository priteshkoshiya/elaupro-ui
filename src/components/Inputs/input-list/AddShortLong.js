import { addInputAPI } from "../../../api/input-api";
import { useParams } from "react-router";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { updateBuilding } from "../../../reducers/buildings";

// button to add corresponding "Short" or "Long" action to input
export default function AddShortLong({ row }) {
	const { project_id, building_id } = useParams();
	const dispatch = useDispatch();

	// button pressed
	async function add(actionId) {
		const newInput = {
			inputRoomId: row.inputRoomId,
			channelId: row.channelId,
			inputDeviceId: row.inputDeviceId,
			actionId,
			channelIndex: row.channelIndex,
			_id: "tmpId_" + Date.now() + row.index,
			neighborOf: row._id,
		};

		// sent request tos erver to add new input
		const { data: d, error } = await addInputAPI(
			project_id,
			building_id,
			newInput,
		);

		if (error) {
			toast.error(error);
		} else {
			dispatch(updateBuilding(d));
		}
	}

	// we need ot now its action to add the oposite one
	const isShort = row.actionId.value === "Short";
	const isLong = row.actionId.value === "Long";

	return (
		<>
			{row.canAdd && (
				<button
					className="btn btn-link btn-icn size-30 bord-circle ms-2 "
					title={isShort ? "Add long press action" : "Add short press action"}
					onClick={() => add(isShort ? "Long" : "Short")}
				>
					{isShort && "+L"}
					{isLong && "+S"}
				</button>
			)}
		</>
	);
}
