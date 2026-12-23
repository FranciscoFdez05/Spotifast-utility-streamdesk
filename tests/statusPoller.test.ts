import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PlayerStatus, TrackStatus } from "../src/services/playerStatus";
import { SpotifastError } from "../src/services/spotifastError";
import { StatusPoller } from "../src/services/statusPoller";

const track: TrackStatus = {
	kind: "track",
	isPlaying: true,
	title: "Go",
	artists: "Band",
	volume: 98,
	isSaved: true,
	coverUrl: null,
	album: "First",
	device: "PC",
	positionMs: 0,
	durationMs: 200_000,
	isShuffleOn: false,
	repeat: "off",
};

const readStatus = vi.fn<() => Promise<PlayerStatus>>();
const onError = vi.fn();
const listener = vi.fn();
let poller: StatusPoller;

describe("StatusPoller", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		readStatus.mockReset().mockResolvedValue(track);
		onError.mockReset();
		listener.mockReset();
		poller = new StatusPoller({ client: { readStatus }, getIntervalMs: () => 2_000, onError });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("comparte una sola lectura entre varias teclas y avisa solo de los cambios", async () => {
		poller.subscribe("a", listener);
		poller.subscribe("b", listener);
		await vi.advanceTimersByTimeAsync(4_000);

		expect(readStatus).toHaveBeenCalledTimes(3);
		expect(listener).toHaveBeenCalledTimes(2);
	});

	it("se detiene cuando no queda ninguna tecla visible", async () => {
		poller.subscribe("a", listener);
		await vi.advanceTimersByTimeAsync(0);
		poller.refreshAfterCommand();
		poller.unsubscribe("a");
		await vi.advanceTimersByTimeAsync(60_000);
		expect(readStatus).toHaveBeenCalledTimes(1);
	});

	it("espacia las lecturas hasta 30 s con la app cerrada y registra el fallo una vez", async () => {
		readStatus.mockRejectedValue(new SpotifastError("closed", "cerrado"));
		poller.subscribe("a", listener);

		await vi.advanceTimersByTimeAsync(4_000 + 8_000 + 16_000);
		expect(readStatus).toHaveBeenCalledTimes(4);
		await vi.advanceTimersByTimeAsync(29_999);
		expect(readStatus).toHaveBeenCalledTimes(4);
		await vi.advanceTimersByTimeAsync(1);
		expect(readStatus).toHaveBeenCalledTimes(5);

		expect(poller.status).toEqual({ kind: "unavailable", reason: "closed" });
		expect(onError).toHaveBeenCalledTimes(1);
	});

	it("repite la lectura si se pide un refresco mientras hay otra en marcha", async () => {
		let finishFirst: (status: PlayerStatus) => void = () => undefined;
		readStatus.mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)));
		poller.subscribe("a", listener);
		poller.refresh();
		finishFirst({ ...track, title: "Anterior" });
		await vi.advanceTimersByTimeAsync(0);

		expect(readStatus).toHaveBeenCalledTimes(2);
		expect(listener).toHaveBeenCalledExactlyOnceWith(track);
	});

	it("adelanta el volumen sin salirse del rango", async () => {
		poller.subscribe("a", listener);
		await vi.advanceTimersByTimeAsync(0);
		poller.applyVolumeDelta(5);
		expect(poller.status).toMatchObject({ volume: 100 });
	});
});
