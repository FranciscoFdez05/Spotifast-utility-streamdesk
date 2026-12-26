import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { resolveLogDirectory } from "../src/logDirectory";

let directory: string;

describe("resolveLogDirectory", () => {
	beforeEach(() => {
		directory = mkdtempSync(path.join(tmpdir(), "spotifast-logs-"));
	});

	afterEach(() => {
		rmSync(directory, { recursive: true });
	});

	it("usa la carpeta indicada y no deja restos de la comprobación", () => {
		const preferredPath = path.join(directory, "logs");
		expect(resolveLogDirectory(preferredPath)).toBe(preferredPath);
		expect(readdirSync(preferredPath)).toEqual([]);
	});

	it("recurre a la carpeta temporal si no puede escribir", () => {
		const blockedPath = path.join(directory, "logs");
		writeFileSync(blockedPath, "un archivo impide crear la carpeta");
		expect(resolveLogDirectory(blockedPath)).toMatch(/spotifast-utility-streamdesk[\\/]logs$/);
	});
});
