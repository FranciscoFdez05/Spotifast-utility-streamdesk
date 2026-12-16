// Localiza spotifast.exe: primero la ruta manual y, si está vacía, las ubicaciones conocidas.

import { stat } from "node:fs/promises";
import path from "node:path";

import { executableName } from "../config/constants";
import { SpotifastError } from "./spotifastError";

export type Environment = Readonly<Record<string, string | undefined>>;

export class ExecutableLocator {
	readonly #getManualPath: () => string;
	readonly #environment: Environment;

	constructor(getManualPath: () => string, environment: Environment = process.env) {
		this.#getManualPath = getManualPath;
		this.#environment = environment;
	}

	// Devuelve la ruta del ejecutable o lanza SpotifastError "notFound".
	// Una ruta manual incorrecta es un error: usar otra copia en silencio sería confuso,
	// porque la versión portable y la instalada no comparten la sesión.
	public async locate(): Promise<string> {
		const manualPath = this.#getManualPath();
		const candidates = manualPath ? getManualCandidates(manualPath) : this.#getKnownCandidates();

		for (const candidate of candidates) {
			if (await isFile(candidate)) {
				return candidate;
			}
		}

		throw new SpotifastError(
			"notFound",
			manualPath ? `No existe ${manualPath}` : `No se ha encontrado ${executableName}; indica su ruta en los ajustes`,
		);
	}

	#getKnownCandidates(): string[] {
		const { LOCALAPPDATA: localAppData } = this.#environment;
		const pathDirectories = (this.#environment.PATH ?? this.#environment.Path ?? "").split(path.delimiter);

		return [
			// Carpeta por defecto del instalador .msi de Spotifast.
			...(localAppData ? [path.join(localAppData, "Programs", "Spotifast", executableName)] : []),
			...pathDirectories.filter((directory) => path.isAbsolute(directory)).map((directory) => path.join(directory, executableName)),
		];
	}
}

// Admite tanto la ruta del archivo como la de la carpeta que lo contiene.
function getManualCandidates(manualPath: string): string[] {
	return path.isAbsolute(manualPath) ? [manualPath, path.join(manualPath, executableName)] : [];
}

async function isFile(filePath: string): Promise<boolean> {
	try {
		return (await stat(filePath)).isFile();
	} catch {
		// Que no exista o no sea accesible equivale a no haberlo encontrado.
		return false;
	}
}
