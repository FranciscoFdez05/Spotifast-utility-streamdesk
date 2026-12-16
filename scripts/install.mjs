// Instala el plugin ya compilado en Elgato Stream Deck o en OpenDeck.
// Uso: instalar.cmd, o node scripts/install.mjs [elgato|opendeck]

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { createInterface } from "node:readline/promises";

const pluginUuid = "com.franciscofdez05.spotifast-utility-streamdesk";
const pluginFolder = `${pluginUuid}.sdPlugin`;
const root = path.join(import.meta.dirname, "..");
const appData = process.env.APPDATA ?? "";

function installInElgato() {
	const installedPath = path.join(appData, "Elgato", "StreamDeck", "Plugins", pluginFolder);
	// Con la carpeta enlazada, el paquete sobrescribiría el propio código del proyecto.
	if (lstatSync(installedPath, { throwIfNoEntry: false })?.isSymbolicLink()) {
		return "El plugin ya está enlazado con esta carpeta. Cierra Stream Deck desde la bandeja y vuelve a abrirlo.";
	}
	// El Explorador abre el paquete con el programa asociado, igual que un doble clic.
	// Termina con código 1 aunque funcione, por eso se ignora el resultado.
	try {
		execFileSync("explorer.exe", [path.join(root, "dist", `${pluginUuid}.streamDeckPlugin`)]);
	} catch {
		// Código de salida sin significado.
	}
	return "Confirma la instalación en la ventana de Stream Deck.";
}

function installInOpenDeck() {
	const openDeckPath = path.join(appData, "opendeck");
	if (!existsSync(openDeckPath)) {
		throw new Error("No encuentro OpenDeck. Instálalo, ábrelo una vez y repite este paso.");
	}
	const targetPath = path.join(openDeckPath, "plugins", pluginFolder);
	const sourcePath = path.join(root, pluginFolder);
	rmSync(targetPath, { recursive: true, force: true });
	cpSync(sourcePath, targetPath, {
		recursive: true,
		filter: (source) => path.relative(sourcePath, source) !== "logs",
	});
	return "Plugin copiado. Cierra OpenDeck desde la bandeja y vuelve a abrirlo.";
}

const installers = { elgato: installInElgato, opendeck: installInOpenDeck };

async function askProgram() {
	const prompt = createInterface({ input: process.stdin, output: process.stdout });
	const answer = await prompt.question("¿Dónde quieres instalarlo?\n  1. Elgato Stream Deck\n  2. OpenDeck\nEscribe 1 o 2: ");
	prompt.close();
	return { 1: "elgato", 2: "opendeck" }[answer.trim()];
}

try {
	const install = installers[process.argv[2] ?? (await askProgram())];
	if (!install) {
		throw new Error("Opción no válida. Escribe 1 o 2.");
	}
	console.log(`\n${install()}`);
} catch (error) {
	console.error(`\nNo se ha podido instalar: ${error.message}`);
	process.exitCode = 1;
}
