# Elaupro front
This project is the frontend part of Elaupro

## Getting started
### Installation
``` shell
npm i --force
```

# Launch Elaupro front
To launch a development server for the frontend, do
``` shell
npm start
```
To build for production, do
``` shell
npm run build
```
Make sure [Elaupro Back](https://bitbucket.org/thenikoos/elaupro-back/src) is launched as well

## Translations
Word translations are defined in `translations.json` in [elaupro back](https://bitbucket.org/thenikoos/elaupro-back/src)
The translation functions will automatically use the user's defined language.

To mark a word as translatable, you have two options:

### JSX
``` jsx
import T from "/src/libs/translate/Component";

function component() {
	return (
		<div>
			<T s="Hello" />
		</div>
	);
}
```

### Regular Javascript
``` javascript
import t from "/src/libs/translate/function";

async function showTranslation() {
	// notice that we need to await the result
	const word = await t("Hello");

	console.log(word)
}
```
