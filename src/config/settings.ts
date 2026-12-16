// Tipos y validación de los ajustes que guarda el Property Inspector.
// Llegan como JSON sin garantías, así que cada lectura aplica límites y valores por defecto.

import type { JsonObject } from "@elgato/utils";

import {
	defaultPollSeconds,
	defaultVolumeStep,
	maxPollSeconds,
	maxSearchLength,
	maxVolumeStep,
	minPollSeconds,
	minVolumeStep,
} from "./constants";

export type GlobalSettings = {
	executablePath: string;
	pollSeconds: number;
	isMarqueeEnabled: boolean;
};

export const playPauseModes = ["toggle", "play", "pause"] as const;
export type PlayPauseMode = (typeof playPauseModes)[number];

export const searchKinds = ["track", "album", "artist", "playlist"] as const;
export type SearchKind = (typeof searchKinds)[number];

export type SearchSettings = {
	kind: SearchKind;
	query: string;
};

// Devuelve los ajustes globales completos a partir del JSON guardado.
export function parseGlobalSettings(raw: JsonObject): GlobalSettings {
	return {
		// "Copiar como ruta de acceso" del Explorador añade comillas alrededor.
		executablePath: readText(raw.executablePath).replace(/^"+|"+$/g, "").trim(),
		pollSeconds: readNumber(raw.pollSeconds, defaultPollSeconds, minPollSeconds, maxPollSeconds),
		isMarqueeEnabled: raw.isMarqueeEnabled !== false,
	};
}

// Devuelve el paso de volumen como entero entre 1 y 100, el rango que acepta la CLI.
export function parseVolumeStep(raw: JsonObject): number {
	return Math.round(readNumber(raw.volumeStep, defaultVolumeStep, minVolumeStep, maxVolumeStep));
}

export function parsePlayPauseMode(raw: JsonObject): PlayPauseMode {
	return readOption(raw.playPauseMode, playPauseModes, "toggle");
}

// Spotifast rechaza los caracteres de control y los textos largos con el mismo código
// de salida que si estuviera cerrado, por eso se limpian aquí.
export function parseSearchSettings(raw: JsonObject): SearchSettings {
	const cleanQuery = readText(raw.searchQuery)
		.toWellFormed()
		.replace(/\p{Cc}+/gu, " ")
		.trim();

	return {
		kind: readOption(raw.searchKind, searchKinds, "track"),
		query: Array.from(cleanQuery).slice(0, maxSearchLength).join("").trim(),
	};
}

function readText(value: unknown): string {
	return typeof value === "string" ? value.trim() : "";
}

function readNumber(value: unknown, fallback: number, min: number, max: number): number {
	const isEmpty = value === null || value === undefined || value === "";
	const parsed = isEmpty ? Number.NaN : Number(value);
	return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

function readOption<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
	return options.find((option) => option === value) ?? fallback;
}
