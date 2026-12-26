// Genera los iconos SVG del plugin a partir de los mismos trazados que usan las teclas.
// Uso: npm run icons

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { colors, drawIcon, type IconName } from "../src/rendering/icons.ts";

const imagesDirectory = path.join(
	import.meta.dirname,
	"..",
	"com.franciscofdez05.spotifast-utility-streamdesk.sdPlugin",
	"imgs",
);

const actionIcons: Record<string, IconName> = {
	"play-pause": "play",
	next: "next",
	previous: "previous",
	"volume-up": "volumeUp",
	"volume-down": "volumeDown",
	"volume-dial": "volume",
	like: "heartFilled",
	"play-search": "search",
	"now-playing": "note",
	open: "open",
	"queue-track": "queue",
	"queue-list": "queue",
	progress: "clock",
	"track-info": "album",
	shuffle: "shuffle",
	repeat: "repeat",
	seek: "forward",
	restart: "replay",
	mute: "volumeOff",
};

function writeSvg(filePath: string, size: number, content: string): void {
	mkdirSync(path.dirname(filePath), { recursive: true });
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${content}</svg>\n`;
	writeFileSync(filePath, svg, "utf8");
}

for (const [actionName, icon] of Object.entries(actionIcons)) {
	const directory = path.join(imagesDirectory, "actions", actionName);
	// Elgato pide el icono de la lista en blanco sobre fondo transparente.
	writeSvg(path.join(directory, "icon.svg"), 20, drawIcon(icon, colors.foreground, 0, 0, 20));
	const background = `<rect width="72" height="72" fill="${colors.background}"/>`;
	writeSvg(path.join(directory, "key.svg"), 72, background + drawIcon(icon, colors.foreground, 14, 14, 44));
}

writeSvg(path.join(imagesDirectory, "plugin", "category-icon.svg"), 28, drawIcon("note", colors.foreground, 2, 2, 24));
