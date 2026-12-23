import { describe, expect, it } from "vitest";

import { parseNowPlaying } from "../src/services/playerStatus";

const sample = "playing\tGo\tThe Band\tFirst\t20000\t200000\t35\ton\ttrack\thttps://i.scdn.co/image/abc\tyes\tSpotifast";

describe("parseNowPlaying", () => {
	it("lee la salida documentada, con fin de línea de Windows incluido", () => {
		expect(parseNowPlaying(`${sample}\r\n`)).toEqual({
			kind: "track",
			isPlaying: true,
			title: "Go",
			artists: "The Band",
			album: "First",
			device: "Spotifast",
			positionMs: 20_000,
			durationMs: 200_000,
			isShuffleOn: true,
			repeat: "track",
			volume: 35,
			isSaved: true,
			coverUrl: "https://i.scdn.co/image/abc",
		});
	});

	it("ignora los campos que se añadan en el futuro", () => {
		expect(parseNowPlaying(`${sample}\tnuevo`)).toMatchObject({ title: "Go", isSaved: true });
	});

	it("distingue entre no guardada y desconocida", () => {
		expect(parseNowPlaying(sample.replace("\tyes\t", "\tno\t"))).toMatchObject({ isSaved: false });
		expect(parseNowPlaying(sample.replace("\tyes\t", "\tunknown\t"))).toMatchObject({ isSaved: null });
	});

	it("descarta las portadas que no son una dirección https", () => {
		expect(parseNowPlaying(sample.replace("https://i.scdn.co/image/abc", ""))).toMatchObject({ coverUrl: null });
		expect(parseNowPlaying(sample.replace("https:", "file:"))).toMatchObject({ coverUrl: null });
	});

	it("reconoce que no suena nada", () => {
		expect(parseNowPlaying("stopped\n")).toEqual({ kind: "stopped" });
	});

	it("admite salidas cortas y rechaza formatos desconocidos", () => {
		expect(parseNowPlaying("paused\tGo\tThe Band")).toMatchObject({
			...{ volume: null, isSaved: null, coverUrl: null, album: "", device: "" },
			...{ positionMs: null, durationMs: null, isShuffleOn: null, repeat: null },
		});
		expect(parseNowPlaying("")).toBeNull();
		expect(parseNowPlaying("buffering\tGo\tThe Band")).toBeNull();
	});
});
