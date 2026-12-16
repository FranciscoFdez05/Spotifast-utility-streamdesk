// Copia en memoria de los ajustes globales, con aviso a quien dependa de ellos.

import type { JsonObject } from "@elgato/utils";

import { parseGlobalSettings, type GlobalSettings } from "./settings";

export class GlobalSettingsStore {
	readonly #listeners = new Map<string, () => void>();
	#settings: GlobalSettings = parseGlobalSettings({});

	public get current(): GlobalSettings {
		return this.#settings;
	}

	public update(raw: JsonObject): void {
		const settings = parseGlobalSettings(raw);
		if (JSON.stringify(settings) === JSON.stringify(this.#settings)) {
			return;
		}
		this.#settings = settings;
		for (const listener of [...this.#listeners.values()]) {
			listener();
		}
	}

	public subscribe(id: string, listener: () => void): void {
		this.#listeners.set(id, listener);
	}

	public unsubscribe(id: string): void {
		this.#listeners.delete(id);
	}
}
