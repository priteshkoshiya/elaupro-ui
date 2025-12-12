"use strict";

export default function toStorageObject(size) {
	// to avoid having too many digits
	const formatFloat = (float) => {
		return float.toLocaleString(undefined, {
			maximumFractionDigits: 1,
		});
	};

	size = size ?? 0;

	if (size < 1000_000 * 100) {
		return {
			unit: "Mo",
			value: formatFloat(size / 1000_000),
		};
	}
	return {
		unit: "Go",
		value: formatFloat(size / 1000_000_000),
	};
}
