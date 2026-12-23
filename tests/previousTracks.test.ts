import { beforeEach, describe, expect, it, vi } from "vitest";

import { parseNowPlaying, type TrackStatus } from "../src/services/playerStatus";
import { PreviousTracks } from "../src/services/previousTracks";
import { parseHistory, type QueueItem } from "../src/services/queue";

const createItem = (title: string): QueueItem => ({ title, artists: "A", coverUrl: null });
const createStatus = (title: string) => parseNowPlaying(`playing\t${title}\tA`) as TrackStatus;

const readHistory = vi.fn<() => Promise<readonly QueueItem[]>>();
const onError = vi.fn();
const listener = vi.fn();
let tracks: PreviousTracks;

function play(title: string, ...upcoming: string[]): string | undefined {
	tracks.observe(createStatus(title), upcoming.map(createItem));
	return tracks.latest?.title;
}

describe("PreviousTracks", () => {
	beforeEach(() => {
		readHistory.mockReset().mockResolvedValue([]);
		onError.mockReset();
		listener.mockReset();
		tracks = new PreviousTracks({ readHistory, onError });
		tracks.subscribe("tecla", listener);
	});

	it("recuerda la canción anterior y retrocede al volver a ella", () => {
		expect(play("uno")).toBeUndefined();
		expect(play("dos")).toBe("uno");
		expect(play("dos")).toBe("uno");
		expect(play("tres")).toBe("dos");
		expect(play("dos")).toBe("uno");
		expect(play("uno")).toBeUndefined();
	});

	it("reconoce los saltos de varias canciones en los dos sentidos", () => {
		play("uno", "dos", "tres", "cuatro");
		expect(play("cuatro")).toBe("tres");
		expect(play("dos")).toBe("uno");
	});

	it("empieza por el historial, sin contar la canción actual", async () => {
		readHistory.mockResolvedValue(["cero", "uno", "dos"].map(createItem));
		play("dos");
		await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());
		expect(tracks.latest?.title).toBe("uno");
		expect(play("uno")).toBe("cero");
	});

	it("recurre al historial si la canción cambió mientras no había teclas", async () => {
		play("uno");
		await vi.waitFor(() => expect(readHistory).toHaveBeenCalledOnce());

		readHistory.mockResolvedValue(["uno", "ocho"].map(createItem));
		const now = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 600_000);
		play("nueve");
		now.mockRestore();
		await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());
		expect(tracks.latest?.title).toBe("ocho");
	});

	it("sigue funcionando si no puede leer el historial", async () => {
		readHistory.mockRejectedValue(new Error("no existe"));
		play("uno");
		await vi.waitFor(() => expect(onError).toHaveBeenCalledOnce());
		expect(play("dos")).toBe("uno");
	});
});

describe("parseHistory", () => {
	it("ordena de la más antigua a la más reciente y admite portadas sin tamaño", () => {
		const createPlay = (name: string) => ({
			track: { name, artists: [{ name: "A" }], album: { images: [{ url: `https://i.scdn.co/${name}`, width: null }] } },
		});
		expect(parseHistory(JSON.stringify([createPlay("nueva"), createPlay("vieja"), {}]))).toEqual([
			{ title: "vieja", artists: "A", coverUrl: "https://i.scdn.co/vieja" },
			{ title: "nueva", artists: "A", coverUrl: "https://i.scdn.co/nueva" },
		]);
	});
});
