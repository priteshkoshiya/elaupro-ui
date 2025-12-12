"use strict";

// only capitalize first letter of string
function capitalizeFirst(word) {
	return word
		.toLowerCase()
		.replace(/(?:^|\s|["'([{])+\S/, (match) => match.toUpperCase());
}

// capitalize first letter of each word
function capitalizeAll(word) {
	return word
		.toLowerCase()
		.replace(/(?:^|\s|["'([{])+\S/g, (match) => match.toUpperCase());
}

// return function to reproduce casing of word
function detectCasing(word) {
	if (word === word.toLowerCase()) {
		return (s) => s.toLowerCase();
	}
	if (word === word.toUpperCase()) {
		return (s) => s.toUpperCase();
	}
	if (word === capitalizeAll(word)) {
		return (s) => capitalizeAll(s);
	}
	return (s) => capitalizeFirst(s);
}

// translate word to language using params
function translateSync(word, language, dictionary) {
	// lowercase search - will mimic casing later
	const needle = word.toLowerCase();
	const found = (dictionary[needle]?.[language] ?? needle).toLowerCase();

	// mimic casing of word
	const casing = detectCasing(word);

	// set translation to found word, mimwc the casing of word
	return casing(found);
}

// cache translator data to avoid fetching multiple times
window.cachedDictionary = undefined;
window.cachedCurrentLanguage = undefined;
window.translatorPromise = undefined;

// fetch translator data if needed, then translate word
export default async function t(s) {
	// if not already fetched - fetch data
	if (window.translatorPromise === undefined) {
		// promise will be resolved when data is available
		window.translatorPromise = Promise.all([
			fetch("/api/v1/translator/", {
				priority: "high",
			})
				.then((r) => {
					if (!r.ok) return undefined;
					return r.json();
				})
				.then((json) => {
					window.cachedDictionary = json?.dictionary;
				}),
			fetch("/api/v1/account", { priority: "high" })
				.then((r) => {
					if (!r.ok) return undefined;
					return r.json();
				})
				.then((json) => {
					window.cachedCurrentLanguage = json?.data?.profile?.language;
				}),
		]);
	}

	// wait for data to be available
	await window.translatorPromise;

	// retreive data from cache
	const dictionary = window.cachedDictionary ?? {};
	const currentLanguage = window.cachedCurrentLanguage ?? "en";

	return translateSync(s, currentLanguage, dictionary);
}
