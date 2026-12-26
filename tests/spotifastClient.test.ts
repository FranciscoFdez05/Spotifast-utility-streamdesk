import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ProcessResult, ProcessRunner } from "../src/services/processRunner";
import { SpotifastClient } from "../src/services/spotifastClient";
import { SpotifastError } from "../src/services/spotifastError";

const executablePath = "C:\\Spotifast\\spotifast.exe";
const success: ProcessResult = { exitCode: 0, isTimeout: false, stdout: "", stderr: "" };

const run = vi.fn<ProcessRunner["run"]>();
const launch = vi.fn<ProcessRunner["launch"]>();
const client = new SpotifastClient({ locate: () => Promise.resolve(executablePath) }, { run, launch });

const getSentArgs = () => run.mock.calls.map(([, args]) => args);

describe("SpotifastClient", () => {
	beforeEach(() => {
		run.mockReset().mockResolvedValue(success);
		launch.mockReset().mockResolvedValue(undefined);
	});

	it("traduce cada operación a los argumentos reales de la CLI", async () => {
		await client.playPause("toggle");
		await client.playPause("play");
		await client.playPause("pause");
		await client.next();
		await client.previous();
		await client.toggleMute();
		await client.toggleLike();
		await client.changeVolume(5);
		await client.changeVolume(-10);

		expect(getSentArgs()).toEqual([
			...[["play-pause"], ["play"], ["pause"], ["next"], ["previous"], ["mute"], ["like"]],
			...[["volume-up", "5"], ["volume-down", "10"]],
		]);
	});

	it("alterna o fija el aleatorio y la repetición, y salta en la canción", async () => {
		await client.setShuffle("toggle");
		await client.setShuffle("off");
		await client.setRepeat("cycle");
		await client.setRepeat("context");
		await client.seek(-10);
		await client.restart();

		expect(getSentArgs()).toEqual([
			...[["shuffle"], ["shuffle", "off"], ["repeat"], ["repeat", "context"]],
			...[["seek", "--", "-10"], ["seek-to", "0"]],
		]);
	});

	it("pasa la búsqueda como un único argumento literal", async () => {
		const query = '--kind "x" & calc.exe | %PATH%';
		await client.playSearch({ kind: "artist", query });
		expect(getSentArgs()).toEqual([["play-search", "--kind", "artist", "--", query]]);
	});

	it("no llama a la CLI con un cambio de volumen nulo y limita los grandes", async () => {
		await client.changeVolume(0);
		await client.changeVolume(250);
		expect(getSentArgs()).toEqual([["volume-up", "100"]]);
	});

	it.each([
		["closed", { ...success, exitCode: 1 }],
		["failed", { ...success, exitCode: 2 }],
		["failed", { ...success, exitCode: null }],
		["timeout", { ...success, exitCode: null, isTimeout: true }],
	] as const)("convierte el resultado en el error %s", async (kind, result) => {
		run.mockResolvedValue(result);
		await expect(client.next()).rejects.toMatchObject({ kind });
	});

	it("propaga que no se encuentra el ejecutable", async () => {
		const locate = () => Promise.reject(new SpotifastError("notFound", "no está"));
		await expect(new SpotifastClient({ locate }, { run, launch }).next()).rejects.toMatchObject({ kind: "notFound" });
		expect(run).not.toHaveBeenCalled();
	});

	it("ejecuta los comandos de uno en uno y sigue tras un fallo", async () => {
		const events: string[] = [];
		run.mockImplementation(async (...[, [command]]) => {
			events.push(`inicio ${command}`);
			await new Promise((resolve) => setTimeout(resolve, 5));
			events.push(`fin ${command}`);
			return command === "next" ? { ...success, exitCode: 1 } : success;
		});

		await Promise.allSettled([client.next(), client.previous()]);
		expect(events).toEqual(["inicio next", "fin next", "inicio previous", "fin previous"]);
	});

	it("rechaza un estado con formato desconocido", async () => {
		run.mockResolvedValue({ ...success, stdout: "???" });
		await expect(client.readStatus()).rejects.toMatchObject({ kind: "failed" });
	});

	it("abre Spotifast con el ejecutable localizado", async () => {
		await client.open();
		expect(launch).toHaveBeenCalledWith(executablePath);
	});
});
