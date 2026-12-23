// Lectura de la cola y el historial que Spotifast guarda en sus archivos. La CLI no los ofrece.

import type { TrackStatus } from "./playerStatus";

export type QueueItem = {
	title: string;
	artists: string;
	coverUrl: string | null;
};

// Las teclas miden como mucho 144 px: basta con la portada de 300.
const minCoverWidth = 300;

type JsonRecord = Record<string, unknown>;

// Convierte el contenido de session.json en la lista de canciones siguientes.
// Lanza un error si el texto no es JSON y descarta las filas que no reconozca.
export function parseQueue(text: string): QueueItem[] {
	const rows = toRecord(JSON.parse(text)).last_queue_rows;
	return toItems(toRecords(rows));
}

// Convierte history.json en las canciones escuchadas, de la más antigua a la más reciente.
export function parseHistory(text: string): QueueItem[] {
	return toItems(toRecords(JSON.parse(text)).map(({ track }) => toRecord(track))).reverse();
}

function toItems(rows: readonly JsonRecord[]): QueueItem[] {
	return rows.flatMap((row) => {
		if (typeof row.name !== "string") {
			return [];
		}
		const artists = toRecords(row.artists).map(({ name }) => name);
		// Los episodios de podcast tienen programa en lugar de artistas y álbum.
		const show = toRecord(row.show);
		const names = artists.length > 0 ? artists : [show.name];
		return [
			{
				title: row.name,
				artists: names.filter((name) => typeof name === "string").join(", "),
				coverUrl: findCoverUrl([toRecord(row.album).images, row.images, show.images]),
			},
		];
	});
}

// Spotifast tarda hasta 30 s en guardar la cola tras cambiar de canción. Quita lo que ya ha
// sonado, o devuelve null si la cola guardada es anterior a la canción actual y no la contiene.
export function getUpcoming(items: readonly QueueItem[], current: TrackStatus, isOutdated: boolean): readonly QueueItem[] | null {
	const index = items.findIndex(({ title, artists }) => title === current.title && artists === current.artists);
	if (isOutdated) {
		return index === -1 ? null : items.slice(index + 1);
	}
	// Con la cola al día, la canción actual puede volver a salir más adelante si se repite la lista.
	return index === 0 ? items.slice(1) : items;
}

function findCoverUrl(candidates: readonly unknown[]): string | null {
	const images = candidates
		.flatMap(toRecords)
		.map(({ url, width }) => ({ url, width: typeof width === "number" ? width : 0 }))
		.filter((image): image is { url: string; width: number } => typeof image.url === "string" && image.url.startsWith("https://"))
		.sort((first, second) => first.width - second.width);
	return (images.find(({ width }) => width >= minCoverWidth) ?? images.at(-1))?.url ?? null;
}

function toRecord(value: unknown): JsonRecord {
	return value !== null && typeof value === "object" ? (value as JsonRecord) : {};
}

function toRecords(value: unknown): JsonRecord[] {
	return Array.isArray(value) ? value.map(toRecord) : [];
}
