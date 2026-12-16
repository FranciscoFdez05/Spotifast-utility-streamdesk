// Trazados de los iconos en un lienzo de 24 x 24. Basados en Material Icons (Apache 2.0).
// Este módulo no importa nada para que scripts/generateIcons.ts pueda cargarlo directamente.

export const colors = {
	background: "#14181D",
	foreground: "#FFFFFF",
	accent: "#3DDC97",
	muted: "#7A848F",
	error: "#FF7A6B",
} as const;

const speaker = '<path d="M3 9v6h4l5 5V4L7 9H3z"/>';
const heartPath =
	"M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

export const icons = {
	play: '<path d="M8 5v14l11-7L8 5z"/>',
	pause: '<path d="M6 5h4v14H6V5zM14 5h4v14h-4V5z"/>',
	next: '<path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>',
	previous: '<path d="M6 6h2v12H6V6zM9.5 12l8.5 6V6l-8.5 6z"/>',
	volumeUp: `${speaker}<path d="M17 8h2v3h3v2h-3v3h-2v-3h-3v-2h3V8z"/>`,
	volumeDown: `${speaker}<path d="M14 11h8v2h-8v-2z"/>`,
	volume: `${speaker}<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`,
	heartFilled: `<path d="${heartPath}"/>`,
	heartOutline: `<path d="${heartPath}" fill="none" stroke="currentColor" stroke-width="2" transform="translate(1.2 1.2) scale(0.9)"/>`,
	search:
		'<path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zM9.5 14C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
	note: '<path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>',
	open: '<path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>',
} as const;

export type IconName = keyof typeof icons;

// Dibuja un icono como grupo SVG. El color se sustituye en el texto porque
// "currentColor" no se resuelve igual en todos los motores SVG.
export function drawIcon(name: IconName, color: string, x: number, y: number, size: number): string {
	const shape = icons[name].replaceAll("currentColor", color);
	return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="${color}">${shape}</g>`;
}
