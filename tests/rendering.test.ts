import { describe, expect, it } from "vitest";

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
