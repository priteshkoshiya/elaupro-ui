import * as React from "react";

import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import T from "../../../libs/translate/Component";

import { confirmable } from "react-confirm";

/**
 * Dialog template for confirm modal
 */

const Confirmation = ({
	okLabel, //?: string;
	cancelLabel, //?: string;
	title, //?: string;
	confirmation, //?: string;
	show, // boolean;
	proceed, // void(boolean);
}) => (
	<div className="static-modal">
		<Modal
			animation={true}
			show={show}
			onHide={() => proceed(false)}
			backdrop={true}
			centered={true}
		>
			<Modal.Body>
				<div
					className="d-flex flex-column align-items-center"
					style={{ gap: 30 }}
				>
					<h4>{confirmation}</h4>
					<div className="d-flex justify-content-center" style={{ gap: 30 }}>
						<div
							role="button"
							className="btn cl-btn s-sm py-2"
							onClick={() => proceed(true)}
							tabIndex={0}
							autoFocus={true}
						>
							{okLabel || <T s="Ok" />}
						</div>
						<div
							className="btn cl-btn s-sm py-2 c-shaded"
							role="button"
							onClick={() => proceed(false)}
							tabIndex={1}
						>
							{cancelLabel || <T s="Cancel" />}
						</div>
					</div>
				</div>
			</Modal.Body>
		</Modal>
	</div>
);

export default confirmable(Confirmation);
