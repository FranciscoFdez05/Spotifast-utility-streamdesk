// Cliente de la CLI de Spotifast: traduce cada operación a sus argumentos
// y los códigos de salida a errores de dominio.

import { commandTimeoutMs } from "../config/constants";
import type { PlayPauseMode, RepeatMode, SearchSettings, ShuffleMode } from "../config/settings";
import type { ExecutableLocator } from "./executableLocator";
import { parseNowPlaying, type PlayerStatus } from "./playerStatus";
import type { ProcessResult, ProcessRunner } from "./processRunner";
import { SpotifastError } from "./spotifastError";

const playPauseCommands: Record<PlayPauseMode, string> = {
	toggle: "play-pause",
	play: "play",
	pause: "pause",
};

// Código con el que la CLI indica que no hay ninguna copia abierta.
const closedExitCode = 1;

export class SpotifastClient {
	readonly #locator: Pick<ExecutableLocator, "locate">;
	readonly #runner: ProcessRunner;
	#commandQueue: Promise<unknown> = Promise.resolve();

	constructor(locator: Pick<ExecutableLocator, "locate">, runner: ProcessRunner) {
		this.#locator = locator;
		this.#runner = runner;
	}

	public playPause(mode: PlayPauseMode): Promise<void> {
		return this.#send([playPauseCommands[mode]]);
	}

	public next(): Promise<void> {
		return this.#send(["next"]);
	}

	public previous(): Promise<void> {
		return this.#send(["previous"]);
	}

	public toggleMute(): Promise<void> {
		return this.#send(["mute"]);
	}

	public toggleLike(): Promise<void> {
		return this.#send(["like"]);
	}

	public setShuffle(mode: ShuffleMode): Promise<void> {
		return this.#send(mode === "toggle" ? ["shuffle"] : ["shuffle", mode]);
	}

	public setRepeat(mode: RepeatMode): Promise<void> {
		return this.#send(mode === "cycle" ? ["repeat"] : ["repeat", mode]);
	}

	// El separador "--" evita que los segundos negativos se lean como opción.
	public seek(seconds: number): Promise<void> {
		return this.#send(["seek", "--", String(seconds)]);
	}

	// A diferencia de "previous", nunca pasa a la canción anterior.
	public restart(): Promise<void> {
		return this.#send(["seek-to", "0"]);
	}

	// Sube (positivo) o baja (negativo) el volumen; la CLI admite de 1 a 100 por llamada.
	public changeVolume(delta: number): Promise<void> {
		const amount = Math.min(100, Math.abs(Math.round(delta)));
		if (amount === 0) {
			return Promise.resolve();
		}
		return this.#send([delta > 0 ? "volume-up" : "volume-down", String(amount)]);
	}

	// El separador "--" evita que una búsqueda que empiece por guion se lea como opción.
	public playSearch({ kind, query }: SearchSettings): Promise<void> {
		return this.#send(["play-search", "--kind", kind, "--", query]);
	}

	// Arrancar sin argumentos abre Spotifast o, si ya está abierto, trae su ventana al frente.
	public async open(): Promise<void> {
		await this.#runner.launch(await this.#locator.locate());
	}

	// Lee el estado actual. Lanza SpotifastError si no se puede obtener.
	public async readStatus(): Promise<PlayerStatus> {
		const result = await this.#execute(["now-playing", "--raw"]);
		const status = parseNowPlaying(result.stdout);
		if (status === null) {
			throw new SpotifastError("failed", "Spotifast ha devuelto un estado con un formato desconocido");
		}
		return status;
	}

	// Los comandos van en cola: dos procesos a la vez podrían llegar a Spotifast en otro orden.
	#send(args: readonly string[]): Promise<void> {
		const command = this.#commandQueue.then(async () => {
			await this.#execute(args);
		});
		this.#commandQueue = command.catch(() => undefined);
		return command;
	}

	async #execute(args: readonly string[]): Promise<ProcessResult> {
		const executablePath = await this.#locator.locate();
		const result = await this.#runner.run(executablePath, args, commandTimeoutMs);

		if (result.isTimeout) {
			throw new SpotifastError("timeout", `Spotifast no ha respondido a "${args[0]}"`);
		}
		if (result.exitCode === closedExitCode) {
			throw new SpotifastError("closed", "Spotifast no está abierto");
		}
		if (result.exitCode !== 0) {
			throw new SpotifastError("failed", `"${args[0]}" ha fallado: ${result.stderr.trim()}`);
		}
		return result;
	}
}
