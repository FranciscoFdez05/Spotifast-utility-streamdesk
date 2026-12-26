// Carpeta de los registros. El SDK de Elgato la crea al cargarse y, si no puede, cierra el plugin:
// rollup.config.mjs hace que pase antes por aquí.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { pluginUuid } from "./config/constants";

// Devuelve la carpeta indicada o, si no se puede escribir en ella, una en la carpeta temporal.
export function resolveLogDirectory(preferredPath: string): string {
	const probePath = path.join(preferredPath, `.prueba-${process.pid}`);
	try {
		mkdirSync(preferredPath, { recursive: true });
		// En Windows, fs.access no tiene en cuenta los permisos: hay que probar a escribir.
		writeFileSync(probePath, "");
		rmSync(probePath);
		return preferredPath;
	} catch {
		return path.join(tmpdir(), pluginUuid, "logs");
	}
}
