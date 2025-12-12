import {
	Tree,
	getBackendOptions,
	MultiBackend,
} from "@minoru/react-dnd-treeview";
import { DndProvider } from "react-dnd";
import { useState } from "react";

// icons used by component
import DownArrow from "./DownArrow.svg";
import RedBox from "./RedBox.svg";
import GreenBox from "./GreenBox.svg";
import BlueBox from "./BlueBox.svg";

// box to the left of row, by each row
const depthIcons = {
	0: BlueBox,
	1: GreenBox,
	2: RedBox,
};

/*
  This component represents the group addresses imported by the user
  It is interactive and support drag and drop
  see https://github.com/minop1205/react-dnd-treeview?tab=readme-ov-file#Render-prop
  for documentation about this component
 */
export default function TreeView({
	data,
	initialOpen,
	maxCharacters,
	setDraggedNode = () => {},
}) {
	const [hoverId, setHoverId] = useState(0);

	return (
		<>
			<DndProvider backend={MultiBackend} options={getBackendOptions()}>
				<Tree
					tree={data}
					rootId={0}
					listComponent={"div"}
					listItemComponent={"div"}
					canDrag={(node) => node.data.draggable}
					sort={false}
					initialOpen={initialOpen}
					onDrop={() => {}}
					onDragStart={(node) => setDraggedNode(node)}
					onDragEnd={() => setDraggedNode(null)}
					render={(node, { hasChild, depth, isOpen, onToggle }) => (
						<div
							onMouseEnter={() => setHoverId(node.id)}
							onMouseLeave={() => setHoverId(0)}
							style={{
								marginLeft: depth * 30,
								display: "flex",
								gap: "10px",
								alignItems: "center",
								cursor: node.data.draggable ? "grab" : "pointer",
								backgroundColor: hoverId === node.id ? "#1883B122" : undefined,
								fontWeight: Math.max(Math.min(600 - depth * 100, 600), 300),
							}}
							onClick={onToggle}
						>
							{(hasChild && (
								<span
									style={{
										display: "flex",
										alignItems: "center",
									}}
								>
									<img
										src={DownArrow}
										width="10"
										style={{
											transform: `rotate(${isOpen ? 0 : -90}deg)`,
											transition: "transform 0.1s",
										}}
									/>
								</span>
							)) || <span style={{ width: 10 }}></span>}
							{depthIcons[depth] && <img src={depthIcons[depth]} />}
							<div>
								<span className="me-1">{node.data.depthTag}</span>{" "}
								<span>
									{node.text.length > maxCharacters
										? node.text.substring(0, maxCharacters) + "..."
										: node.text}
								</span>
							</div>
						</div>
					)}
				/>
			</DndProvider>
		</>
	);
}
