import js from "@eslint/js";
import tseslint from "typescript-eslint";

const browserGlobals = {
	document: "readonly",
	window: "readonly",
	SDPIComponents: "readonly",
};

export default tseslint.config(
	{ ignores: ["node_modules/", "dist/", "*.sdPlugin/bin/", "*.sdPlugin/ui/sdpi-components.js"] },
	js.configs.recommended,
	...tseslint.configs.recommended,
	{
		files: ["**/*.ts"],
		rules: {
			"@typescript-eslint/naming-convention": [
				"error",
				{ selector: "default", format: ["camelCase"] },
				{ selector: "typeLike", format: ["PascalCase"] },
				{ selector: "import", format: null },
				// Claves impuestas por APIs externas, como UUID en el SDK de Elgato o "border_w" en los layouts.
				{ selector: "objectLiteralProperty", format: null },
			],
		},
	},
	{
		files: ["*.sdPlugin/ui/*.js"],
		languageOptions: { globals: browserGlobals, sourceType: "script" },
	},
	{
		files: ["scripts/*.mjs"],
		languageOptions: { globals: { console: "readonly" } },
	},
	{
		files: ["rollup.config.mjs"],
		languageOptions: { globals: { process: "readonly" } },
	},
);
