import commonjs from "@rollup/plugin-commonjs";
import nodeResolve from "@rollup/plugin-node-resolve";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import url from "node:url";

const isWatching = !!process.env.ROLLUP_WATCH;
const sdPlugin = "com.franciscofdez05.spotifast-utility-streamdesk.sdPlugin";

// Código incluido que no pasa por Rollup: la librería del Property Inspector y los iconos.
const extraNotices = [
	["sdpi-components (MIT)", `${sdPlugin}/ui/sdpi-components.LICENSE.md`],
	["Lit, incluido en sdpi-components (BSD-3-Clause)", "licenses/lit.txt"],
	["Material Icons, base de los iconos, con cambios (Apache-2.0)", "licenses/material-icons.txt"],
];

// Reúne las licencias de los paquetes que acaban dentro de plugin.js. Falla si alguno no trae la suya.
function createNotices(moduleIds) {
	const directories = new Set();
	for (const id of moduleIds) {
		const match = /^\0?(.*[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+)[\\/]/.exec(id);
		if (match) {
			directories.add(match[1]);
		}
	}
	const packages = [...directories].sort().map((directory) => {
		const { name, version, license } = JSON.parse(readFileSync(path.join(directory, "package.json"), "utf8"));
		const licenseFile = readdirSync(directory).find((file) => /^licen[sc]e/i.test(file));
		if (!licenseFile) {
			throw new Error(`${name} no incluye su licencia`);
		}
		return [`${name} ${version} (${license})`, path.join(directory, licenseFile)];
	});
	const sections = [...packages, ...extraNotices].map(
		([title, file]) => `${"=".repeat(80)}\n${title}\n${"=".repeat(80)}\n\n${readFileSync(file, "utf8").replaceAll("\r\n", "\n").trim()}\n`,
	);
	return `Este plugin incluye el siguiente código de terceros.\n\n${sections.join("\n")}`;
}

const config = {
	input: "src/plugin.ts",
	output: {
		file: `${sdPlugin}/bin/plugin.js`,
		sourcemap: isWatching,
		sourcemapPathTransform: (relativeSourcePath, sourcemapPath) => {
			return url.pathToFileURL(path.resolve(path.dirname(sourcemapPath), relativeSourcePath)).href;
		},
	},
	plugins: [
		{
			name: "watch-externals",
			buildStart: function () {
				this.addWatchFile(`${sdPlugin}/manifest.json`);
			},
		},
		{
			// El SDK no permite elegir la carpeta de registros (ver src/logDirectory.ts).
			name: "safe-log-directory",
			transform(code, id) {
				if (!/@elgato[\\/]streamdeck[\\/]dist[\\/]logging[\\/]index\.js$/.test(id)) {
					return null;
				}
				const original = 'path.join(cwd(), "logs")';
				if (!code.includes(original)) {
					this.error("El SDK ha cambiado la carpeta de registros: revisa safe-log-directory");
				}
				const modulePath = JSON.stringify(path.resolve("src/logDirectory.ts"));
				return {
					code: `import { resolveLogDirectory } from ${modulePath};\n${code.replace(original, `resolveLogDirectory(${original})`)}`,
					map: null,
				};
			},
		},
		typescript({
			include: ["src/**/*.ts"],
			noEmitOnError: true,
			mapRoot: isWatching ? "./" : undefined,
		}),
		nodeResolve({
			browser: false,
			exportConditions: ["node"],
			preferBuiltins: true,
		}),
		commonjs(),
		!isWatching && terser(),
		{
			name: "third-party-notices",
			writeBundle() {
				writeFileSync(`${sdPlugin}/THIRD-PARTY-NOTICES.txt`, createNotices(this.getModuleIds()));
			},
		},
		{
			name: "emit-module-package-file",
			generateBundle() {
				this.emitFile({ fileName: "package.json", source: `{ "type": "module" }`, type: "asset" });
			},
		},
	],
};

export default config;
