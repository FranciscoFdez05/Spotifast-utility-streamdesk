import { mkdir, mkdtemp, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseNowPlaying, type TrackStatus } from "../src/services/playerStatus";
import { getUpcoming, parseQueue, type QueueItem } from "../src/services/queue";
import { QueueStore } from "../src/services/queueStore";
import { locateSession } from "../src/services/sessionLocator";

const createImages = (name: string) => [64, 300, 640].map((width) => ({ url: `https://i.scdn.co/${name}${width}`, width }));
const createRow = (name: string) => ({ type: "track", name, artists: [{ name: "A" }, { name: "B" }], album: { images: createImages(name) } });
const createSession = (...names: string[]) => JSON.stringify({ last_queue_rows: names.map(createRow) });
const createTrack = (title: string) => parseNowPlaying(`playing\t${title}\tA, B`) as TrackStatus;
const getTitles = (items: readonly QueueItem[] | null) => items?.map(({ title }) => title) ?? null;

describe("parseQueue", () => {
	it("lee título, artistas y la portada mediana", () => {
		expect(parseQueue(createSession("uno"))).toEqual([{ title: "uno", artists: "A, B", coverUrl: "https://i.scdn.co/uno300" }]);
	});

	it("admite episodios y canciones sin portada, y descarta lo desconocido", () => {
		const episode = { type: "episode", name: "Ep", images: createImages("ep"), show: { name: "Programa" } };
		const local = { name: "Local", album: { images: [{ url: "file:///x.png", width: 300 }] } };
		expect(parseQueue(JSON.stringify({ last_queue_rows: [episode, local, null, {}] }))).toEqual([
			{ title: "Ep", artists: "Programa", coverUrl: "https://i.scdn.co/ep300" },
			{ title: "Local", artists: "", coverUrl: null },
		]);
		expect(parseQueue("{}")).toEqual([]);
	});
});

describe("getUpcoming", () => {
	const items = parseQueue(createSession("uno", "dos", "tres", "uno"));

	it("quita lo que ya ha sonado si la cola es antigua", () => {
		expect(getTitles(getUpcoming(items, createTrack("dos"), true))).toEqual(["tres", "uno"]);
		expect(getUpcoming(items, createTrack("otra"), true)).toBeNull();
	});

	it("respeta las repeticiones si la cola está al día", () => {
		expect(getTitles(getUpcoming(items, createTrack("tres"), false))).toHaveLength(4);
		expect(getTitles(getUpcoming(items, createTrack("uno"), false))).toEqual(["dos", "tres", "uno"]);
	});
});

describe("QueueStore", () => {
	let folder: string;
	let sessionPath: string;
	let store: QueueStore;
	const listener = vi.fn();
	const onError = vi.fn();

	beforeEach(async () => {
		listener.mockReset();
		onError.mockReset();
		folder = await mkdtemp(path.join(tmpdir(), "spotifast-cola-"));
		sessionPath = path.join(folder, "session.json");
		store = new QueueStore({ locateSession: () => Promise.resolve(sessionPath), getIntervalMs: () => 10, onError });
	});

	afterEach(async () => {
		store.unsubscribe("tecla");
		await rm(folder, { recursive: true });
	});

	it("avisa solo cuando cambia el archivo y conserva la cola si queda ilegible", async () => {
		await writeFile(sessionPath, createSession("uno", "dos"));
		store.subscribe("tecla", listener);
		await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());
		await new Promise((resolve) => setTimeout(resolve, 60));
		expect(listener).toHaveBeenCalledOnce();

		await writeFile(sessionPath, "{");
		await utimes(sessionPath, 1, 1);
		await vi.waitFor(() => expect(onError).toHaveBeenCalled());
		expect(getTitles(store.getUpcoming(createTrack("cero")))).toEqual(["uno", "dos"]);
	});

	it("avanza la cola al cambiar de canción aunque Spotifast no la haya guardado", async () => {
		await writeFile(sessionPath, createSession("uno", "dos", "tres"));
		await utimes(sessionPath, 1, 1);
		store.subscribe("tecla", listener);
		await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());

		expect(getTitles(store.getUpcoming(createTrack("cero")))).toEqual(["uno", "dos", "tres"]);
		expect(getTitles(store.getUpcoming(createTrack("dos")))).toEqual(["tres"]);
		expect(store.getUpcoming(createTrack("otra lista"))).toBeNull();
	});

	it("prefiere los datos de la versión portable", async () => {
		const executablePath = path.join(folder, "spotifast.exe");
		expect(await locateSession(executablePath, "C:\\Local")).toBe("C:\\Local\\paolino\\spotifast\\data\\session.json");

		const portableFolder = path.join(folder, "spotifast-data", "state");
		await mkdir(portableFolder, { recursive: true });
		await writeFile(path.join(portableFolder, "session.json"), "{}");
		expect(await locateSession(executablePath, "C:\\Local")).toBe(path.join(portableFolder, "session.json"));
	});
});
