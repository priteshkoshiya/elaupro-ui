"use strict";

// get binary content of file in file input
export default async function readFileContent(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();

		reader.onload = function () {
			resolve(reader.result);
		};

		reader.onerror = function () {
			reject(reader.error);
		};

		reader.readAsBinaryString(file);
	});
}
