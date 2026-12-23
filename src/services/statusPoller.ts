// Sondeo compartido del estado. Todas las teclas escuchan aquí (patrón Observer),
// de modo que hay un solo proceso de lectura por intervalo aunque haya muchas teclas.

import { maxBackoffMs, refreshAfterCommandMs } from "../config/constants";
import type { PlayerStatus } from "./playerStatus";
import type { SpotifastClient } from "./spotifastClient";
import { toSpotifastError, type SpotifastError } from "./spotifastError";

export type StatusListener = (status: PlayerStatus) => void;

export type StatusPollerOptions = {
	client: Pick<SpotifastClient, "readStatus">;
	getIntervalMs: () => number;
	onError?: (error: SpotifastError) => void;
	// Recibe cada cambio antes que las teclas.
	onStatus?: (status: PlayerStatus) => void;
};

export class StatusPoller {
	readonly #options: StatusPollerOptions;
	readonly #listeners = new Map<string, StatusListener>();
	#status: PlayerStatus = { kind: "pending" };
	#failureCount = 0;
	#isReading = false;
	#isReadPending = false;
	#pollTimer: NodeJS.Timeout | undefined;
	#refreshTimers: NodeJS.Timeout[] = [];

	constructor(options: StatusPollerOptions) {
		this.#options = options;
	}

	public get status(): PlayerStatus {
		return this.#status;
	}

	// Registra una tecla visible. El sondeo solo funciona mientras haya alguna.
	public subscribe(id: string, listener: StatusListener): void {
		const isFirst = this.#listeners.size === 0;
		this.#listeners.set(id, listener);
		if (isFirst) {
			this.refresh();
		}
	}

	public unsubscribe(id: string): void {
		this.#listeners.delete(id);
		if (this.#listeners.size === 0) {
			clearTimeout(this.#pollTimer);
			this.#clearRefreshTimers();
		}
	}

	// Relee ahora y reinicia la espera por fallos, por ejemplo al cambiar los ajustes.
	public refresh(): void {
		this.#failureCount = 0;
		void this.#poll();
	}

	// Programa las relecturas posteriores a un comando, sustituyendo las que hubiera.
	public refreshAfterCommand(): void {
		this.#clearRefreshTimers();
		this.#refreshTimers = refreshAfterCommandMs.map((delayMs) => setTimeout(() => this.refresh(), delayMs));
	}

	// Adelanta el volumen en pantalla sin esperar a la CLI; la siguiente lectura lo corrige.
	public applyVolumeDelta(delta: number): void {
		if (this.#status.kind !== "track" || this.#status.volume === null) {
			return;
		}
		const volume = Math.min(100, Math.max(0, this.#status.volume + delta));
		this.#publish({ ...this.#status, volume });
	}

	async #poll(): Promise<void> {
		if (this.#listeners.size === 0) {
			return;
		}
		// Si ya hay una lectura en marcha puede traer datos viejos: se repite al terminar.
		if (this.#isReading) {
			this.#isReadPending = true;
			return;
		}

		clearTimeout(this.#pollTimer);
		this.#isReading = true;
		const status = await this.#read();
		this.#isReading = false;

		if (this.#isReadPending) {
			this.#isReadPending = false;
			void this.#poll();
			return;
		}

		this.#publish(status);
		if (this.#listeners.size > 0) {
			this.#pollTimer = setTimeout(() => void this.#poll(), this.#getNextDelayMs());
		}
	}

	async #read(): Promise<PlayerStatus> {
		try {
			const status = await this.#options.client.readStatus();
			this.#failureCount = 0;
			return status;
		} catch (error) {
			const spotifastError = toSpotifastError(error);
			this.#failureCount++;
			// Solo el primer fallo de cada racha, para no llenar el registro con la app cerrada.
			if (this.#failureCount === 1) {
				this.#options.onError?.(spotifastError);
			}
			return { kind: "unavailable", reason: spotifastError.kind };
		}
	}

	#getNextDelayMs(): number {
		const intervalMs = this.#options.getIntervalMs();
		const backoffMs = Math.min(maxBackoffMs, intervalMs * 2 ** this.#failureCount);
		return Math.max(intervalMs, backoffMs);
	}

	#publish(status: PlayerStatus): void {
		if (JSON.stringify(status) === JSON.stringify(this.#status)) {
			return;
		}
		this.#status = status;
		this.#options.onStatus?.(status);
		for (const listener of [...this.#listeners.values()]) {
			listener(status);
		}
	}

	#clearRefreshTimers(): void {
		this.#refreshTimers.forEach((timer) => clearTimeout(timer));
		this.#refreshTimers = [];
	}
}
