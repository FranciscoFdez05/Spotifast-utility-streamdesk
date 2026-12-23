// Recuerda las canciones que han sonado para saber cuál es la anterior. La CLI no lo dice,
// y el historial de Spotifast solo incluye las que se escuchan al menos 30 segundos.

import { historyGapMs, maxPreviousTracks } from "../config/constants";
import type { PlayerStatus } from "./playerStatus";
import type { QueueItem } from "./queue";

export type PreviousTracksOptions = {
	// De la más antigua a la más reciente.
	readHistory: () => Promise<readonly QueueItem[]>;
	onError: (message: string) => void;
};

export class PreviousTracks {
	readonly #options: PreviousTracksOptions;
	readonly #listeners = new Map<string, () => void>();
	#played: readonly QueueItem[] = [];
	#current: QueueItem | null = null;
	#upcoming: readonly QueueItem[] = [];
	#seenAtMs = 0;

	constructor(options: PreviousTracksOptions) {
		this.#options = options;
	}

	public get latest(): QueueItem | null {
		return this.#played.at(-1) ?? null;
	}

	public subscribe(id: string, listener: () => void): void {
		this.#listeners.set(id, listener);
	}

	public unsubscribe(id: string): void {
		this.#listeners.delete(id);
	}

	// Recibe cada cambio de estado, con las canciones que siguen a la actual si se conocen.
	public observe(status: PlayerStatus, upcoming: readonly QueueItem[] | null): void {
		if (status.kind !== "track") {
			return;
		}
		const { title, artists, coverUrl } = status;
		const next: QueueItem = { title, artists, coverUrl };
		const isGap = Date.now() - this.#seenAtMs > historyGapMs;
		this.#seenAtMs = Date.now();

		if (this.#current === null || !isSame(this.#current, next)) {
			const played = this.#current && this.#follow(this.#current, next);
			this.#played = (played ?? (this.#current ? [...this.#played, this.#current] : [])).slice(-maxPreviousTracks);
			this.#current = next;
			// Sin teclas visibles no se lee el estado: lo que sonó entonces solo está en el historial.
			if (played === null && isGap) {
				void this.#loadHistory(next);
			}
		}
		this.#upcoming = upcoming ?? [];
	}

	// Deduce cómo se ha llegado a la canción nueva. Devuelve null si no se reconoce el camino.
	#follow(current: QueueItem, next: QueueItem): readonly QueueItem[] | null {
		if (this.latest !== null && isSame(this.latest, next)) {
			return this.#played.slice(0, -1);
		}
		const skipped = this.#upcoming.findIndex((item) => isSame(item, next));
		if (skipped !== -1) {
			return [...this.#played, current, ...this.#upcoming.slice(0, skipped)];
		}
		const returned = this.#played.findLastIndex((item) => isSame(item, next));
		return returned === -1 ? null : this.#played.slice(0, returned);
	}

	async #loadHistory(current: QueueItem): Promise<void> {
		try {
			const history = await this.#options.readHistory();
			const last = history.at(-1);
			// Mientras se leía puede haber cambiado la canción: entonces ya no vale.
			if (last === undefined || this.#current !== current) {
				return;
			}
			this.#played = (isSame(last, current) ? history.slice(0, -1) : history).slice(-maxPreviousTracks);
		} catch (error) {
			this.#options.onError(`No se ha podido leer el historial: ${String(error)}`);
			return;
		}
		for (const listener of [...this.#listeners.values()]) {
			listener();
		}
	}
}

function isSame(first: QueueItem, second: QueueItem): boolean {
	return first.title === second.title && first.artists === second.artists;
}
