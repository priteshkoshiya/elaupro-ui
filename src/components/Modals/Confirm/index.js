import { createConfirmation } from "react-confirm";
import Dialog from "./Dialog";

/**
 * Use this modal to simulte await confirmModal()
 * The only difference is that you'll have to await it
 */

// create confirm function
const confirmFunction = createConfirmation(Dialog);

// This is optional. But wrapping function makes it easy to use.
export default function confirm(confirmation, options = {}) {
	return confirmFunction({ ...options, confirmation });
}
