// Vigila el archivo de sesión de Spotifast mientras haya teclas que muestren la cola.
// Solo lo lee: ese archivo es de Spotifast.

import { readFile, stat } from "node:fs/promises";

import type { TrackStatus } from "./playerStatus";
import { getUpcoming, parseQueue, type QueueItem } from "./queue";

export type QueueStoreOptions = {
	locateSession: () => Promise<string>;
	getIntervalMs: () => number;
	onError: (message: string) => void;
};

export class QueueStore {
	readonly #options: QueueStoreOptions;
	readonly #listeners = new Map<string, () => void>();
	#items: readonly QueueItem[] | null = null;
	#savedAtMs = 0;
	#fileKey = "";
	#trackKey: string | undefined;
	#trackChangedAtMs = 0;
	#lastError = "";
	#isReading = false;
	#timer: NodeJS.Timeout | undefined;

	constructor(options: QueueStoreOptions) {
		this.#options = options;
	}

	public subscribe(id: string, listener: () => void): void {
		this.#listeners.set(id, listener);
		if (this.#listeners.size === 1) {
			void this.#poll();
		}
	}

	public unsubscribe(id: string): void {
		this.#listeners.delete(id);
		if (this.#listeners.size === 0) {
			clearTimeout(this.#timer);
		}
	}

	// Canciones que siguen a la actual, o null si todavía no se conocen.
	public getUpcoming(current: TrackStatus): readonly QueueItem[] | null {
		const trackKey = `${current.title}\t${current.artists}`;
		if (this.#trackKey !== undefined && trackKey !== this.#trackKey) {
			this.#trackChangedAtMs = Date.now();
		}
		this.#trackKey = trackKey;
		return this.#items && getUpcoming(this.#items, current, this.#savedAtMs < this.#trackChangedAtMs);
	}

	async #poll(): Promise<void> {
		if (this.#isReading) {
			return;
		}
		clearTimeout(this.#timer);
		this.#isReading = true;
		const hasChanged = await this.#read();
		this.#isReading = false;

		if (this.#listeners.size > 0) {
			this.#timer = setTimeout(() => void this.#poll(), this.#options.getIntervalMs());
		}
		if (hasChanged) {
			for (const listener of [...this.#listeners.values()]) {
				listener();
			}
		}
	}

	// Si falla conserva la última cola conocida: puede coincidir con el guardado de Spotifast.
	async #read(): Promise<boolean> {
		try {
			const sessionPath = await this.#options.locateSession();
			const { mtimeMs } = await stat(sessionPath);
			const fileKey = `${sessionPath}|${mtimeMs}`;
			if (fileKey === this.#fileKey) {
				return false;
			}
			this.#items = parseQueue(await readFile(sessionPath, "utf8"));
			this.#savedAtMs = mtimeMs;
			this.#fileKey = fileKey;
			this.#lastError = "";
			return true;
		} catch (error) {
			const message = `No se ha podido leer la cola: ${String(error)}`;
			if (message !== this.#lastError) {
				this.#lastError = message;
				this.#options.onError(message);
			}
			return false;
		}
	}
}
