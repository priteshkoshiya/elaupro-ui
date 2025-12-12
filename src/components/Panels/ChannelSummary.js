import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { useLocation } from "react-router-dom";

import T from "../../libs/translate/Component";

/**
 * This component is the "Project Channels" side box
 * in the "Buildings" menu.
 * change refresh's value to refetch the data
 */

export default function ChannelSummary({ refresh }) {
	const [channels, setChannels] = useState([]);
	const { building_id } = useParams();
	const location = useLocation();

	// fetch and set data
	async function refreshChannels(building_id) {
		const r = await fetch(`/api/v1/channels/projectChannels/${building_id}`);
		const json = await r.json();
		setChannels(json.filter((x) => x.available + x.used > 0));
	}

	// refresh on building change, urld change and refresh toggle
	useEffect(() => {
		refreshChannels(building_id);
	}, [building_id, refresh, location]);

	return (
		<div className="row">
			<div className="col-12">
				<div className="cl-card s-md card-sidebar w-100">
					<div className="row align-items-center mb-3">
						<div className="col-12">
							<h4 className="fw-black mb-0">
								<T s="Project Channels" />
							</h4>
						</div>
						<div className="col-12 d-flex flex-row-reverse mt-4">
							<div
								className="mx-2"
								style={{
									fontSize: "0.7em",
								}}
							>
								<T s="USED" /> / <T s="AVAIL." />
							</div>
						</div>
					</div>

					{channels.map(({ name, used, available }, index) => {
						// tag style
						let className =
							"panel mb-3 d-flex fw-bold txt-color-dark-2 justify-content-between";

						// color tag according to available/used
						if (available >= used) {
							className += " c-success";
						} else {
							className += " c-danger";
						}

						return (
							<div key={index} className={className}>
								<div>{name}</div>
								<div>
									{used} / {available}
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
