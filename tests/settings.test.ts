import { describe, expect, it } from "vitest";

import {
	parseGlobalSettings,
	parseIsCoverVisible,
	parsePlayPauseMode,
	parseQueuePosition,
	parseSearchSettings,
	parseSeekSeconds,
	parseVolumeStep,
} from "../src/config/settings";

describe("ajustes", () => {
	it("usa valores por defecto con un objeto vacío", () => {
		expect(parseGlobalSettings({})).toEqual({ executablePath: "", pollSeconds: 2, isMarqueeEnabled: true });
		expect(parseVolumeStep({})).toBe(5);
		expect(parsePlayPauseMode({})).toBe("toggle");
		expect(parseIsCoverVisible({})).toBe(true);
		expect(parseSearchSettings({})).toEqual({ kind: "track", query: "" });
	});

	it("quita las comillas de una ruta copiada del Explorador", () => {
		expect(parseGlobalSettings({ executablePath: ' "C:\\Mi carpeta\\spotifast.exe" ' }).executablePath).toBe(
			"C:\\Mi carpeta\\spotifast.exe",
		);
	});

	it("acepta números como texto y los limita al rango válido", () => {
		expect(parseVolumeStep({ volumeStep: "10" })).toBe(10);
		expect(parseVolumeStep({ volumeStep: 0 })).toBe(1);
		expect(parseVolumeStep({ volumeStep: 500 })).toBe(100);
		expect(parseVolumeStep({ volumeStep: "abc" })).toBe(5);
		expect(parseVolumeStep({ volumeStep: null })).toBe(5);
		expect(parseGlobalSettings({ pollSeconds: 0 }).pollSeconds).toBe(1);
	});

	it("limita la posición en la cola y no admite un salto de cero segundos", () => {
		expect([undefined, "3", 0, 99].map((queuePosition) => parseQueuePosition(queuePosition === undefined ? {} : { queuePosition }))).toEqual([1, 3, 1, 10]);
		expect([-30, 0, "abc"].map((seekSeconds) => parseSeekSeconds({ seekSeconds }))).toEqual([-30, 10, 10]);
	});

	it("descarta opciones desconocidas", () => {
		expect(parsePlayPauseMode({ playPauseMode: "stop" })).toBe("toggle");
		expect(parseSearchSettings({ searchKind: "show" }).kind).toBe("track");
	});

	it("limpia los caracteres que Spotifast rechazaría", () => {
		expect(parseSearchSettings({ searchQuery: " danza\trota\n" }).query).toBe("danza rota");
		expect(parseSearchSettings({ searchQuery: "a".repeat(250) }).query).toHaveLength(200);
	});
});
