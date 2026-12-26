import { describe, expect, it } from "vitest";

import { formatTime } from "../src/rendering/formatTime";
import { needsMarquee, renderKey, type KeyView } from "../src/rendering/keyRenderer";
import { estimateTextWidth, getMarqueePositions, truncateText } from "../src/rendering/marquee";

const still = { isMarqueeEnabled: false, marqueeStep: 0 };
const decode = (image: string) => Buffer.from(image.split(",")[1], "base64").toString("utf8");
const createView = (...lines: string[]): KeyView => ({ icon: "note", iconColor: "#FFFFFF", lines });

describe("imagen de las teclas", () => {
	it("escapa los títulos para no romper el SVG", () => {
		const svg = decode(renderKey(createView('<A>&"B\u0007', "x\uD800"), still));
		expect(svg).toContain("&lt;A&gt;&amp;&quot;B ");
		expect(svg).not.toContain("\u0007");
		expect(svg).toContain("x�");
	});

	it("solo anima los textos que no caben", () => {
		expect(needsMarquee(createView("Go", "Band"))).toBe(false);
		expect(needsMarquee(createView("Go", "Un artista con un nombre muy largo"))).toBe(true);
		expect(needsMarquee(createView())).toBe(false);
	});

	it("atenúa la portada solo en pausa y pone el texto y la posición encima", () => {
		const image = "data:image/jpeg;base64,Zm90bw==";
		const render = (isDimmed: boolean, ...lines: string[]) =>
			decode(renderKey({ ...createView(...lines), cover: { image, isDimmed } }, still));

		expect(render(false)).toContain(`xlink:href="${image}"`);
		expect(render(false)).not.toContain('fill-opacity="0.55"');
		expect(render(true)).toContain('fill-opacity="0.55"');
		const captioned = decode(renderKey({ ...createView("Go"), cover: { image, isDimmed: false, tag: "2" } }, still));
		expect(captioned).toMatch(/<image.*>Go<.*>2</);
	});

	it("coloca el icono arriba y el texto abajo, también con la portada atenuada", () => {
		const cover = { image: "data:image/jpeg;base64,Zm90bw==", isDimmed: false };
		const svg = decode(renderKey({ ...createView("Go"), cover }, still));
		expect(svg).toContain('cx="118" cy="26"');
		expect(svg).toContain(">Go<");

		const dimmed = decode(renderKey({ ...createView("Go"), cover: { ...cover, isDimmed: true } }, still));
		expect(dimmed).toMatch(/fill-opacity="0.55".*>Go</);
	});

	it("dibuja la barra de progreso en proporción", () => {
		const render = (progress?: number) => decode(renderKey({ ...createView("1:00"), progress }, still));
		expect(render(0.5)).toContain('width="60" height="5"');
		expect(render()).not.toContain('height="5"');
	});

	it("da formato a los tiempos", () => {
		expect([0, 185_000, 3_729_000].map(formatTime)).toEqual(["0:00", "3:05", "1:02:09"]);
	});

	it("recorta un texto enorme sin bloquear el plugin", () => {
		const startMs = performance.now();
		expect(truncateText("ñ".repeat(100_000), 25)).toMatch(/^ñ{2,20}…$/);
		expect(performance.now() - startMs).toBeLessThan(1_000);
	});

	it("recorta con puntos suspensivos si la marquesina está desactivada", () => {
		const title = "Una canción con un título larguísimo";
		const truncated = truncateText(title, 25);
		expect(truncated).toMatch(/^Una.*…$/);
		expect(estimateTextWidth(truncated, 25)).toBeLessThanOrEqual(132);
		expect(decode(renderKey(createView(title, "Banda"), still))).toContain(truncated);
	});

	it("empieza quieta, avanza y vuelve al principio sin saltos", () => {
		const title = "Una canción con un título larguísimo";
		const [start] = getMarqueePositions(title, 25, 0);
		const positions = Array.from({ length: 200 }, (...[, step]) => getMarqueePositions(title, 25, step)[0]);

		expect(positions.slice(0, 4)).toEqual([start, start, start, start]);
		expect(positions[4]).toBeLessThan(start);
		expect(positions.slice(5)).toContain(start);
	});
});
