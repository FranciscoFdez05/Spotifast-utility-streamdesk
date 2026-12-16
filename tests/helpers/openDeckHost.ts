// Anfitrión simulado con el protocolo de OpenDeck 2.14.3, según su código fuente:
// arranca el plugin con los mismos argumentos, usa "<uuid>.sdPlugin" como identificador
// y nunca devuelve el "id" de las peticiones de ajustes.

import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";

import { WebSocketServer, type WebSocket } from "ws";

export const pluginFolder = "com.franciscofdez05.spotifast-utility-streamdesk.sdPlugin";
export const pluginDirectory = path.resolve(import.meta.dirname, "..", "..", pluginFolder);
export const actionPrefix = path.basename(pluginFolder, ".sdPlugin");

export type HostMessage = {
	event: string;
	context?: string;
	payload?: Record<string, unknown>;
	[key: string]: unknown;
};

type Settings = Record<string, unknown>;
type Instance = { action: string; context: string; controller: "Keypad" | "Encoder"; settings: Settings };

const deviceId = "sd-TEST";

// Mismo contenido que info_param.rs de OpenDeck, que se presenta como versión 7.1.0.
const registrationInfo = {
	application: {
		font: "ui-sans-serif",
		language: "es",
		platform: "windows",
		platformVersion: "10.0.26300",
		version: "7.1.0",
	},
	plugin: { uuid: pluginFolder, version: "0.1.0.0" },
	devicePixelRatio: 0,
	colors: {},
	devices: [{ id: deviceId, name: "Stream Deck", size: { rows: 3, columns: 5 }, type: 0 }],
};

export class OpenDeckHost {
	public readonly messages: HostMessage[] = [];
	public globalSettings: Settings;
	readonly #instances = new Map<string, Instance>();
	readonly #server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
	#process: ChildProcess | undefined;
	#socket: WebSocket | undefined;
	#output = "";

	constructor(globalSettings: Settings = {}) {
		this.globalSettings = globalSettings;
	}

	public get output(): string {
		return this.#output;
	}

	// Arranca el plugin compilado con Node y espera a que se registre.
	public async start(): Promise<void> {
		await once(this.#server, "listening");
		const { port } = this.#server.address() as AddressInfo;
		const manifest = JSON.parse(readFileSync(path.join(pluginDirectory, "manifest.json"), "utf8")) as Record<string, string>;
		const connected = once(this.#server, "connection") as Promise<[WebSocket]>;

		const args = [
			...[manifest.CodePath, "-port", String(port), "-pluginUUID", pluginFolder],
			...["-registerEvent", "registerPlugin", "-info", JSON.stringify(registrationInfo)],
		];
		this.#process = spawn(process.execPath, args, { cwd: pluginDirectory, stdio: "pipe", windowsHide: true });
		this.#process.stdout?.on("data", (chunk) => (this.#output += String(chunk)));
		this.#process.stderr?.on("data", (chunk) => (this.#output += String(chunk)));

		[this.#socket] = await connected;
		this.#socket.on("message", (data) => this.#handleMessage(JSON.parse(String(data)) as HostMessage));
		await this.waitFor((message) => message.event === "registerPlugin");
	}

	public async stop(): Promise<void> {
		if (this.#process && this.#process.exitCode === null) {
			const exited = once(this.#process, "exit");
			this.#process.kill();
			await exited;
		}
		this.#server.close();
	}

	// Coloca una acción en la posición indicada y devuelve su contexto.
	public addAction(name: string, position: number, settings: Settings = {}): string {
		const controller = name === "volume-dial" ? "Encoder" : "Keypad";
		const context = `${deviceId}.Default.${controller}.${position}.0`;
		this.#instances.set(context, { action: `${actionPrefix}.${name}`, context, controller, settings });
		this.emit("willAppear", context);
		return context;
	}

	public emit(event: string, context: string, payload: Record<string, unknown> = {}): void {
		const instance = this.#instances.get(context);
		if (!instance) {
			throw new Error(`No hay ninguna acción en ${context}`);
		}
		this.#send({
			event,
			action: instance.action,
			context,
			device: deviceId,
			payload: {
				settings: instance.settings,
				coordinates: { row: 0, column: 0 },
				controller: instance.controller,
				state: 0,
				isInMultiAction: false,
				...payload,
			},
		});
	}

	// El Property Inspector guarda ajustes: OpenDeck avisa al plugin sin incluir "id".
	public setActionSettings(context: string, settings: Settings): void {
		const instance = this.#instances.get(context);
		if (instance) {
			instance.settings = settings;
			this.emit("didReceiveSettings", context);
		}
	}

	public setGlobalSettings(settings: Settings): void {
		this.globalSettings = settings;
		this.#sendGlobalSettings();
	}

	public sendFromPropertyInspector(context: string, payload: Record<string, unknown>): void {
		const action = this.#instances.get(context)?.action;
		this.#send({ event: "propertyInspectorDidAppear", action, context, device: deviceId });
		this.#send({ event: "sendToPlugin", action, context, payload });
	}

	// Devuelve el primer mensaje que cumpla la condición a partir de la posición indicada.
	public async waitFor(isMatch: (message: HostMessage) => boolean, from = 0, timeoutMs = 8_000): Promise<HostMessage> {
		const deadline = Date.now() + timeoutMs;
		while (Date.now() < deadline) {
			const found = this.messages.slice(from).find(isMatch);
			if (found) {
				return found;
			}
			await new Promise((resolve) => setTimeout(resolve, 20));
		}
		throw new Error(`Mensaje no recibido. Eventos: ${this.messages.map(({ event }) => event).join(", ")}\n${this.#output}`);
	}

	#handleMessage(message: HostMessage): void {
		this.messages.push(message);
		// Igual que OpenDeck, solo responde si el contexto es el identificador del plugin.
		if (message.event === "getGlobalSettings" && message.context === pluginFolder) {
			this.#sendGlobalSettings();
		}
	}

	#sendGlobalSettings(): void {
		this.#send({ event: "didReceiveGlobalSettings", payload: { settings: this.globalSettings } });
	}

	#send(message: object): void {
		this.#socket?.send(JSON.stringify(message));
	}
}

// Texto del SVG enviado en un setImage, para comprobar lo que vería el usuario.
export function decodeImage(message: HostMessage): string {
	return Buffer.from(String(message.payload?.image).split(",")[1], "base64").toString("utf8");
}
