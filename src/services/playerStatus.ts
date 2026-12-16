// Modelo del estado del reproductor y lectura de "spotifast now-playing --raw".

import type { SpotifastErrorKind } from "./spotifastError";

export type TrackStatus = {
	kind: "track";
	isPlaying: boolean;
	title: string;
	artists: string;
	// null si Spotifast no informa de un valor válido.
	volume: number | null;
	// null mientras Spotifast no sabe si la canción está en favoritos.
	isSaved: boolean | null;
};

export type PlayerStatus =
	| { kind: "pending" }
	| { kind: "stopped" }
	| { kind: "unavailable"; reason: SpotifastErrorKind }
	| TrackStatus;

// Posición de cada campo en la salida de la CLI. Spotifast solo añade campos al final.
const fieldIndex = { state: 0, title: 1, artists: 2, volume: 6, saved: 10 } as const;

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
		volume: parseVolume(fields[fieldIndex.volume]),
		isSaved: parseSaved(fields[fieldIndex.saved]),
	};
}

function parseVolume(text: string | undefined): number | null {
	if (text === undefined || !/^\d+$/.test(text)) {
		return null;
	}
	return Math.min(100, Number(text));
}

function parseSaved(text: string | undefined): boolean | null {
	if (text === "yes") {
		return true;
	}
	return text === "no" ? false : null;
}
