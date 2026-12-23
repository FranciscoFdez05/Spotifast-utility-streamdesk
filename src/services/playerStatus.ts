// Modelo del estado del reproductor y lectura de "spotifast now-playing --raw".

import type { SpotifastErrorKind } from "./spotifastError";

export const repeatStates = ["off", "context", "track"] as const;
export type RepeatState = (typeof repeatStates)[number];

export type TrackStatus = {
	kind: "track";
	isPlaying: boolean;
	title: string;
	artists: string;
	album: string;
	device: string;
	// Los campos que admiten null lo usan cuando Spotifast no informa de un valor válido.
	positionMs: number | null;
	durationMs: number | null;
	isShuffleOn: boolean | null;
	repeat: RepeatState | null;
	volume: number | null;
	// null mientras Spotifast no sabe si la canción está en favoritos.
	isSaved: boolean | null;
	// Dirección web de la portada, o null si no la hay.
	coverUrl: string | null;
};

export type PlayerStatus =
	| { kind: "pending" }
	| { kind: "stopped" }
	| { kind: "unavailable"; reason: SpotifastErrorKind }
	| TrackStatus;

// Posición de cada campo en la salida de la CLI. Spotifast solo añade campos al final.
const fieldIndex = {
	...{ state: 0, title: 1, artists: 2, album: 3, position: 4, duration: 5 },
	...{ volume: 6, shuffle: 7, repeat: 8, coverUrl: 9, saved: 10, device: 11 },
} as const;

// Convierte la línea separada por tabuladores en un estado.
// Devuelve null si el texto no tiene el formato documentado.
export function parseNowPlaying(output: string): TrackStatus | { kind: "stopped" } | null {
	const fields = output.replace(/\r?\n$/, "").split("\t");
	const state = fields[fieldIndex.state];

	if (state === "stopped") {
		return { kind: "stopped" };
	}
	if ((state !== "playing" && state !== "paused") || fields.length <= fieldIndex.artists) {
		return null;
	}

	return {
		kind: "track",
		isPlaying: state === "playing",
		title: fields[fieldIndex.title],
		artists: fields[fieldIndex.artists],
		album: fields[fieldIndex.album] ?? "",
		device: fields[fieldIndex.device] ?? "",
		positionMs: parseInteger(fields[fieldIndex.position]),
		durationMs: parseInteger(fields[fieldIndex.duration]),
		isShuffleOn: parseFlag(fields[fieldIndex.shuffle], "on", "off"),
		repeat: repeatStates.find((state) => state === fields[fieldIndex.repeat]) ?? null,
		volume: parseVolume(fields[fieldIndex.volume]),
		isSaved: parseFlag(fields[fieldIndex.saved], "yes", "no"),
		coverUrl: parseCoverUrl(fields[fieldIndex.coverUrl]),
	};
}

function parseVolume(text: string | undefined): number | null {
	const volume = parseInteger(text);
	return volume === null ? null : Math.min(100, volume);
}

function parseInteger(text: string | undefined): number | null {
	return text !== undefined && /^\d+$/.test(text) ? Number(text) : null;
}

function parseCoverUrl(text: string | undefined): string | null {
	return text?.startsWith("https://") ? text : null;
}

function parseFlag(text: string | undefined, onText: string, offText: string): boolean | null {
	if (text === onText) {
		return true;
	}
	return text === offText ? false : null;
}
