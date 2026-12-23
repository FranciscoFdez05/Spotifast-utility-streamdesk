// Convierte la descripción de una tecla en una imagen SVG de 144 x 144.
// El texto va dentro de la imagen para no pisar el título que ponga el usuario.

import { colors, drawIcon, type IconName } from "./icons";
import { getMarqueePositions, isOverflowing, keySize, truncateText } from "./marquee";

export type KeyView = {
	icon: IconName;
	iconColor: string;
	// Hasta tres líneas: una etiqueta, título y artista, o una lista.
	lines: readonly string[];
	lineColor?: string;
	// Portada a tecla completa. Con ella solo se dibuja la primera línea, sobre una franja inferior.
	cover?: KeyCover;
	// Barra inferior, de 0 a 1.
	progress?: number;
};

// "image" es una data URL. Atenuada lleva el icono grande encima; sin atenuar, pequeño en una
// esquina superior derecha. "tag" es un texto corto que sustituye al icono en la esquina
// superior izquierda, como la posición en la cola.
export type KeyCover = { image: string; isDimmed: boolean; tag?: string };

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
	{
		iconSize: 30,
		iconY: 8,
		lines: [
			{ y: 66, fontSize: 21, weight: 700 },
			{ y: 98, fontSize: 21, weight: 400 },
			{ y: 130, fontSize: 21, weight: 400 },
		],
	},
];

const captionLine = { y: 135, fontSize: 20, weight: 600 };

const fontFamily = "Segoe UI, Arial, sans-serif";

export function renderKey(view: KeyView, options: RenderOptions): string {
	if (view.cover) {
		return toKeyImage(renderCover(view.cover, view, options));
	}
	const layout = getLayout(view);
	const icon = drawIcon(view.icon, view.iconColor, (keySize - layout.iconSize) / 2, layout.iconY, layout.iconSize);
	const texts = layout.lines.map((line, index) =>
		renderLine(view.lines[index], { ...line, color: view.lineColor ?? colors.foreground }, options),
	);

	return toKeyImage(`${icon}${texts.join("")}${renderProgress(view.progress)}`);
}

// Indica si alguna línea no cabe y, por tanto, la tecla necesita animarse.
export function needsMarquee(view: KeyView): boolean {
	const lines = view.cover ? [captionLine] : getLayout(view).lines;
	return view.lines.some((text, index) => index < lines.length && isOverflowing(text, lines[index].fontSize));
}

// Icono suelto para la pantalla táctil de los dials.
export function renderDialIcon(icon: IconName, color: string): string {
	const size = 48;
	return toSvgDataUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${drawIcon(icon, color, 0, 0, size)}</svg>`,
	);
}

function renderCover({ image, isDimmed, tag }: KeyCover, { icon, iconColor, lines }: KeyView, options: RenderOptions): string {
	const size = `width="${keySize}" height="${keySize}"`;
	const picture = `<image ${size} preserveAspectRatio="xMidYMid slice" xlink:href="${image}"/>`;
	const caption =
		lines.length === 0
			? ""
			: `<rect y="112" width="${keySize}" height="32" fill="${colors.background}" fill-opacity="0.8"/>` +
				renderLine(lines[0], { ...captionLine, color: colors.foreground }, options);
	if (isDimmed) {
		const { iconSize, iconY } = layouts[lines.length === 0 ? 0 : 1];
		const shade = `<rect ${size} fill="${colors.background}" fill-opacity="0.55"/>`;
		return `${picture}${shade}${drawIcon(icon, iconColor, (keySize - iconSize) / 2, iconY, iconSize)}${caption}`;
	}
	const drawBadge = (x: number, y: number, radius: number) =>
		`<circle cx="${x}" cy="${y}" r="${radius}" fill="${colors.background}" fill-opacity="0.8"/>`;
	if (tag !== undefined) {
		const text = renderText(tag, { y: 29, fontSize: 20, weight: 700, color: iconColor }, 22, "middle");
		return `${picture}${caption}${drawBadge(22, 22, 16)}${text}`;
	}
	return `${picture}${caption}${drawBadge(118, 26, 20)}${drawIcon(icon, iconColor, 104, 12, 28)}`;
}

function renderProgress(progress: number | undefined): string {
	if (progress === undefined) {
		return "";
	}
	const draw = (width: number, color: string) => `<rect x="12" y="133" width="${width}" height="5" rx="2.5" fill="${color}"/>`;
	const fullWidth = keySize - 24;
	return draw(fullWidth, colors.muted) + draw(Math.round(fullWidth * progress), colors.accent);
}

// "xlink:href" en lugar de "href" porque algunos motores SVG solo admiten la forma antigua.
function toKeyImage(content: string): string {
	return toSvgDataUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${keySize}" height="${keySize}" viewBox="0 0 ${keySize} ${keySize}">` +
			`<rect width="${keySize}" height="${keySize}" fill="${colors.background}"/>${content}</svg>`,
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
