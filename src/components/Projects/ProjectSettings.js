/**
 * The two checkboxes to customize project settings
 */

import T from "../../libs/translate/Component";

export default function ProjectSettings({
	disableAutomaticTagCreation,
	setDisableAutomaticTagCreation,
	disableAutomaticKnxAddressing,
	setDisableAutomaticKnxAddressing,
	disableAutomaticGlobalCommands,
	setDisableAutomaticGlobalCommands,
	imported,
}) {
	const grayStyle = imported ? { backgroundColor: '#e9ecef', opacity: 0.6 } : {};

	return (
		<>
			<div className="cl-card h-100">
				<div className="h5 fw-medium mb-3">
					<T s="Settings" />
				</div>
				<div>
					<div className="form-check d-flex align-items-center mb-3">
						<input
							className="form-check-input s-md"
							type="checkbox"
							name="auto-tag"
							checked={!disableAutomaticTagCreation}
							id="auto-tag"
							onChange={() => {
								setDisableAutomaticTagCreation(!disableAutomaticTagCreation);
							}}
							disabled={imported}
							style={grayStyle}
						/>
						<label className="form-check-label ms-2 fw-medium" htmlFor="ch-1">
							<T s="Automatic tags creation" />
						</label>
					</div>
					<div className="form-check d-flex align-items-center mb-3">
						<input
							className="form-check-input s-md"
							type="checkbox"
							name="auto-address"
							checked={!disableAutomaticKnxAddressing}
							id="auto-address"
							onChange={() => {
								setDisableAutomaticKnxAddressing(
									!disableAutomaticKnxAddressing,
								);
							}}
							disabled={imported}
							style={grayStyle}
						/>
						<label className="form-check-label ms-2 fw-medium" htmlFor="ch-1">
							<T s="Automatic" /> <T s="KNX" /> <T s="addressing" />
						</label>
					</div>
					<div className="form-check d-flex align-items-center mb-3">
						<input
							className="form-check-input s-md"
							type="checkbox"
							name="auto-address"
							checked={!disableAutomaticGlobalCommands}
							id="auto-global"
							onChange={() => {
								setDisableAutomaticGlobalCommands(
									!disableAutomaticGlobalCommands,
								);
							}}
						/>
						<label className="form-check-label ms-2 fw-medium" htmlFor="ch-1">
							<T s="Automatic global commands in rooms" />
						</label>
					</div>
				</div>
			</div>
		</>
	);
}
