"use strict";

// returns the two first letters of a string
export default function toInitials(str) {
	if (!str) return "NA";
	str = str.split(" ");
	let w1 = (str[0] ?? "").toUpperCase();
	let w2 = (str[1] ?? "").toUpperCase();
	if (w1) w1 = w1[0];
	if (w2) w2 = w2[0];
	return w1 + w2;
}
