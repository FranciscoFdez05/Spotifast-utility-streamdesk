// Pruebas del plugin compilado contra el protocolo de OpenDeck. Necesitan "npm run build" antes.

import { readFile } from "node:fs/promises";

import { afterEach, describe, expect, it } from "vitest";

import { actionPrefix, decodeImage, OpenDeckHost, pluginFolder } from "./helpers/openDeckHost";

const keyActions = [
	...["play-pause", "next", "previous", "volume-up", "volume-down", "like", "play-search", "now-playing", "open"],
	...["queue-track", "queue-list", "progress", "track-info", "shuffle", "repeat", "seek", "restart", "mute"],
];

// Eventos que OpenDeck 2.14.3 sabe interpretar; cualquier otro lo descarta con un aviso.
const supportedEvents = new Set([
	...["registerPlugin", "getGlobalSettings", "setImage", "setFeedback"],
	...["showAlert", "showOk", "sendToPropertyInspector", "logMessage"],
]);

let host: OpenDeckHost;

async function startHost(globalSettings: Record<string, unknown>): Promise<void> {
	host = new OpenDeckHost(globalSettings);
	await host.start();
	await host.waitFor(({ event }) => event === "getGlobalSettings");
}

const isImageFor = (context: string, text: string) => (message: { event: string; context?: string }) =>
	message.event === "setImage" && message.context === context && decodeImage(message).includes(text);

describe("plugin compilado con el protocolo de OpenDeck", () => {
	afterEach(async () => {
		await host.stop();
	});

	it("se registra con el nombre de la carpeta y dibuja todas las acciones", async () => {
		await startHost({ executablePath: "C:\\no-existe\\spotifast.exe" });

		expect(host.messages[0]).toEqual({ event: "registerPlugin", uuid: pluginFolder });
		for (const [position, name] of keyActions.entries()) {
			const context = host.addAction(name, position);
			await host.waitFor((message) => message.event === "setImage" && message.context === context);
		}
		const dial = host.addAction("volume-dial", 0);
		const feedback = await host.waitFor((message) => message.event === "setFeedback" && message.context === dial);

		expect(feedback.payload?.icon).toMatch(/^data:image\/svg\+xml;base64,/);
		expect(host.messages.filter(({ event }) => !supportedEvents.has(event))).toEqual([]);
	});

	it("avisa en la tecla si no encuentra el ejecutable", async () => {
		await startHost({ executablePath: "C:\\no-existe\\spotifast.exe" });
		const context = host.addAction("play-pause", 0);

		await host.waitFor(isImageFor(context, "Sin ejecutable"));
		host.emit("keyDown", context);
		await host.waitFor((message) => message.event === "showAlert" && message.context === context);
	});

	it("muestra Cerrado cuando el ejecutable termina con código 1", async () => {
		// Node termina con código 1 al no encontrar el script "now-playing", igual que Spotifast cerrado.
		await startHost({ executablePath: process.execPath });
		const context = host.addAction("now-playing", 0);

		await host.waitFor(isImageFor(context, "Cerrado"));
	});

	it("aplica los ajustes guardados aunque OpenDeck no devuelva el id", async () => {
		await startHost({ executablePath: process.execPath, isMarqueeEnabled: false });
		const context = host.addAction("play-search", 0);
		host.setActionSettings(context, { searchQuery: "Danza & rota" });
		host.setGlobalSettings({ executablePath: "C:\\no-existe\\spotifast.exe" });

		await host.waitFor(isImageFor(context, "Danza &amp; rota"));
		await host.waitFor(isImageFor(context, "Sin ejecutable"));
	});

	it("sigue funcionando si los ajustes llegan como null", async () => {
		await startHost({ executablePath: "C:\\no-existe\\spotifast.exe" });
		const context = host.addAction("play-search", 0);
		await host.waitFor(isImageFor(context, "Sin ejecutable"));

		const from = host.messages.length;
		host.emit("didReceiveSettings", context, { settings: null });
		host.emit("willAppear", context, { settings: null });
		host.emit("keyDown", context, { settings: null });
		await host.waitFor((message) => message.event === "showAlert" && message.context === context, from);
		expect(host.output).toBe("");
	});

	it("informa al Property Inspector del ejecutable en uso", async () => {
		await startHost({ executablePath: process.execPath });
		const context = host.addAction("next", 0);
		host.sendFromPropertyInspector(context, { event: "checkExecutable" });

		const reply = await host.waitFor(({ event }) => event === "sendToPropertyInspector");
		expect(reply.context).toBe(context);
		expect(reply.payload).toEqual({ event: "executableStatus", isFound: true, message: process.execPath });
	});

	it("declara en el manifest las mismas acciones que registra", async () => {
		const manifest = JSON.parse(await readFile(`${pluginFolder}/manifest.json`, "utf8")) as Record<string, Record<string, string>[]>;
		await startHost({});

		expect(manifest.Actions.map(({ UUID: uuid }) => uuid).sort()).toEqual(
			[...keyActions, "volume-dial"].map((name) => `${actionPrefix}.${name}`).sort(),
		);
	});
});
