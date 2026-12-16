// Reloj único de las marquesinas. Se detiene solo cuando ninguna tecla tiene texto que mover.

import { marqueeIntervalMs } from "../config/constants";

export class MarqueeClock {
	readonly #callbacks = new Map<string, () => void>();
	#timer: NodeJS.Timeout | undefined;

	public start(id: string, onStep: () => void): void {
		this.#callbacks.set(id, onStep);
		this.#timer ??= setInterval(() => this.#tick(), marqueeIntervalMs);
	}

	public stop(id: string): void {
		this.#callbacks.delete(id);
		if (this.#callbacks.size === 0) {
			clearInterval(this.#timer);
			this.#timer = undefined;
		}
	}

	#tick(): void {
		for (const onStep of [...this.#callbacks.values()]) {
			onStep();
		}
	}
}
