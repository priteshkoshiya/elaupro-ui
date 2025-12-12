import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import T from "../../../../libs/translate/Component";

/**
 * Home Assistant Entities Component
 * Displays a list of Home Assistant entities that can be dragged to widget objects
 */
export default function HomeAssistantEntities({ setDraggedNode = () => {} }) {
	const [filterWord, setFilterWord] = useState("");
	const [hoverId, setHoverId] = useState(null);
	const { building_id } = useParams();

	// Get Home Assistant entities from Redux
	const { homeAssistantEntities = {}, buildings = [] } = useSelector((s) => s);

	// Get current building's server serial number
	const building = useMemo(
		() => buildings.find((f) => f._id === building_id),
		[building_id, buildings]
	);

	const serverSerialNumber = building?.serverSerialNumber;

	// Get entities for this server
	const entities = useMemo(() => {
		if (!serverSerialNumber) {
			return [];
		}
		const entities = homeAssistantEntities[serverSerialNumber]?.entities || [];
		return entities;
	}, [serverSerialNumber, homeAssistantEntities]);

	// Filter entities based on search
	const filteredEntities = useMemo(() => {
		if (!filterWord) return entities;

		const searchLower = filterWord.toLowerCase();
		return entities.filter(
			(entity) =>
				entity.entity_id?.toLowerCase().includes(searchLower) ||
				entity.attributes?.friendly_name?.toLowerCase().includes(searchLower)
		);
	}, [entities, filterWord]);

	// Handle drag start
	const handleDragStart = (entity) => {
		// Create a node structure similar to KNX group addresses
		const node = {
			id: entity.entity_id,
			text: entity.attributes?.friendly_name || entity.entity_id,
			data: {
				entity_id: entity.entity_id,
				state: entity.state,
				attributes: entity.attributes,
				draggable: true,
			},
		};
		setDraggedNode(node);
	};

	const handleDragEnd = () => {
		setDraggedNode(null);
	};

	if (entities.length === 0) {
		return (
			<div className="bg-white p-4" style={{ borderRadius: 20, height: "100%" }}>
				<h3 className="fw-bold">
					<T s="Home Assistant Entities" />
				</h3>
				<div className="d-flex justify-content-center py-3 text-muted">
					<T s="No Home Assistant entities available" />
				</div>
			</div>
		);
	}

	return (
		<div className="bg-white p-4" style={{ borderRadius: 20, height: "100%" }}>
			<h3 className="fw-bold">
				<T s="Select Entity" />
			</h3>
			<div className="my-3">
				<input
					type="text"
					className="form-control"
					placeholder="Search entities..."
					value={filterWord}
					onChange={(e) => setFilterWord(e.target.value)}
				/>
			</div>
			<div style={{ maxHeight: "calc(45vh - 150px)", overflowY: "auto" }}>
				{filteredEntities.length === 0 ? (
					<div className="d-flex justify-content-center py-3 text-muted">
						<T s="No matching entities found" />
					</div>
				) : (
					<div>
						{filteredEntities.map((entity) => {
							const displayName =
								entity.attributes?.friendly_name || entity.entity_id;
							const domain = entity.entity_id?.split(".")[0] || "";

							return (
								<div
									key={entity.entity_id}
									draggable={true}
									onDragStart={() => handleDragStart(entity)}
									onDragEnd={handleDragEnd}
									onMouseEnter={() => setHoverId(entity.entity_id)}
									onMouseLeave={() => setHoverId(null)}
									style={{
										padding: "8px 12px",
										marginBottom: "4px",
										cursor: "grab",
										backgroundColor:
											hoverId === entity.entity_id ? "#1883B122" : undefined,
										borderRadius: "4px",
										transition: "background-color 0.1s",
									}}
								>
									<div
										style={{
											display: "flex",
											flexDirection: "column",
											gap: "4px",
										}}
									>
										<div style={{ fontWeight: 500, fontSize: "14px" }}>
											{displayName.length > 50
												? displayName.substring(0, 50) + "..."
												: displayName}
										</div>
										<div
											style={{
												fontSize: "12px",
												color: "#666",
												display: "flex",
												gap: "8px",
											}}
										>
											<span
												style={{
													backgroundColor: "#e3f2fd",
													padding: "2px 6px",
													borderRadius: "3px",
													fontSize: "11px",
												}}
											>
												{domain}
											</span>
											<span>{entity.entity_id}</span>
										</div>
										{entity.state && (
											<div
												style={{
													fontSize: "11px",
													color: "#999",
												}}
											>
												State: {entity.state}
											</div>
										)}
									</div>
								</div>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
