// Localiza el archivo de sesión de la copia de Spotifast que se está usando.

import { access } from "node:fs/promises";
import path from "node:path";

// La versión portable guarda sus datos junto al ejecutable; la instalada, en la carpeta del usuario.
export async function locateSession(executablePath: string, localAppData: string): Promise<string> {
	const portablePath = path.join(path.dirname(executablePath), "spotifast-data", "state", "session.json");
	try {
		await access(portablePath);
		return portablePath;
	} catch {
		return path.join(localAppData, "paolino", "spotifast", "data", "session.json");
	}
}
