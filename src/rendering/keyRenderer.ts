// Convierte la descripción de una tecla en una imagen SVG de 144 x 144.
// El texto va dentro de la imagen para no pisar el título que ponga el usuario.

import { colors, drawIcon, type IconName } from "./icons";
import { getMarqueePositions, isOverflowing, keySize, truncateText } from "./marquee";

export type KeyView = {
	icon: IconName;
	iconColor: string;
	// Hasta dos líneas: una etiqueta, o título y artista.
	lines: readonly string[];
	lineColor?: string;
};

export type RenderOptions = {
	isMarqueeEnabled: boolean;
	marqueeStep: number;
};

type TextLine = { y: number; fontSize: number; weight: number; color: string };
type KeyLayout = { iconSize: number; iconY: number; lines: readonly Omit<TextLine, "color">[] };

// Un diseño por número de líneas: cuanto más texto, más pequeño el icono.
const layouts: readonly KeyLayout[] = [
	{ iconSize: 88, iconY: 28, lines: [] },
	{ iconSize: 72, iconY: 18, lines: [{ y: 124, fontSize: 22, weight: 600 }] },
	{
		iconSize: 44,
		iconY: 10,
		lines: [
			{ y: 86, fontSize: 25, weight: 700 },
			{ y: 120, fontSize: 21, weight: 400 },
		],
	},
];

const fontFamily = "Segoe UI, Arial, sans-serif";

export function renderKey(view: KeyView, options: RenderOptions): string {
	const layout = getLayout(view);
	const icon = drawIcon(view.icon, view.iconColor, (keySize - layout.iconSize) / 2, layout.iconY, layout.iconSize);
	const texts = layout.lines.map((line, index) =>
		renderLine(view.lines[index], { ...line, color: view.lineColor ?? colors.foreground }, options),
	);

	return toSvgDataUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${keySize}" height="${keySize}" viewBox="0 0 ${keySize} ${keySize}">` +
			`<rect width="${keySize}" height="${keySize}" fill="${colors.background}"/>${icon}${texts.join("")}</svg>`,
	);
}

// Indica si alguna línea no cabe y, por tanto, la tecla necesita animarse.
export function needsMarquee(view: KeyView): boolean {
	return getLayout(view).lines.some((line, index) => isOverflowing(view.lines[index], line.fontSize));
}

// Icono suelto para la pantalla táctil de los dials.
export function renderDialIcon(icon: IconName, color: string): string {
	const size = 48;
	return toSvgDataUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${drawIcon(icon, color, 0, 0, size)}</svg>`,
	);
}

function getLayout(view: KeyView): KeyLayout {
	return layouts[Math.min(view.lines.length, layouts.length - 1)];
}

function renderLine(text: string, line: TextLine, options: RenderOptions): string {
	if (options.isMarqueeEnabled && isOverflowing(text, line.fontSize)) {
		return getMarqueePositions(text, line.fontSize, options.marqueeStep)
			.filter((x) => x < keySize)
			.map((x) => renderText(text, line, x, "start"))
			.join("");
	}
	return renderText(truncateText(text, line.fontSize), line, keySize / 2, "middle");
}

function renderText(text: string, line: TextLine, x: number, anchor: "start" | "middle"): string {
	return (
		`<text x="${x}" y="${line.y}" text-anchor="${anchor}" font-family="${fontFamily}" font-size="${line.fontSize}" ` +
		`font-weight="${line.weight}" fill="${line.color}">${escapeXml(text)}</text>`
	);
}

// Los títulos vienen de fuera: sin escapar, un "&" dejaría la tecla sin imagen.
function escapeXml(text: string): string {
	return text
		.toWellFormed()
		.replace(/\p{Cc}/gu, " ")
		.replace(/[￾￿]/g, "")
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

// En base64 porque el motor de dials de OpenDeck descarta los SVG codificados como URL.
function toSvgDataUrl(svg: string): string {
	return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}
