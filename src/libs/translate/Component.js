"use strict";

import { useState, useEffect } from "react";

import t from "./function.js";

/**
 * This component is wrapper around the translate async function
 * It will translate the word once data is available
 */

const T = ({ s }) => {
	const [translation, setTranslation] = useState(s);

	// will translate s when data is available
	useEffect(() => {
		t(s).then(setTranslation);
	}, [s]);

	return <>{translation}</>;
};

export default T;
