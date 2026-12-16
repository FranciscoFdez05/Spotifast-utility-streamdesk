import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ExecutableLocator } from "../src/services/executableLocator";

let directory: string;

async function createExecutable(...segments: string[]): Promise<string> {
	const filePath = path.join(directory, ...segments, "spotifast.exe");
	await mkdir(path.dirname(filePath), { recursive: true });
	await writeFile(filePath, "");
	return filePath;
}

describe("ExecutableLocator", () => {
	beforeEach(async () => {
		directory = await mkdtemp(path.join(tmpdir(), "spotifast-"));
	});

	afterEach(async () => {
		await rm(directory, { recursive: true });
	});

	it("encuentra la instalación estándar antes que el PATH", async () => {
		const installed = await createExecutable("Programs", "Spotifast");
		const inPath = await createExecutable("bin");
		const environment = { LOCALAPPDATA: directory, PATH: path.dirname(inPath) };
		await expect(new ExecutableLocator(() => "", environment).locate()).resolves.toBe(installed);
	});

	it("busca en el PATH si no está instalado", async () => {
		const inPath = await createExecutable("bin");
		const environment = { LOCALAPPDATA: directory, Path: `relativa${path.delimiter}${path.dirname(inPath)}` };
		await expect(new ExecutableLocator(() => "", environment).locate()).resolves.toBe(inPath);
	});

	it("admite como ruta manual el archivo o su carpeta", async () => {
		const portable = await createExecutable("portable");
		await expect(new ExecutableLocator(() => portable, {}).locate()).resolves.toBe(portable);
		await expect(new ExecutableLocator(() => path.dirname(portable), {}).locate()).resolves.toBe(portable);
	});

	it("no usa otra copia si la ruta manual es incorrecta", async () => {
		await createExecutable("Programs", "Spotifast");
		const locator = new ExecutableLocator(() => path.join(directory, "otra.exe"), { LOCALAPPDATA: directory });
		await expect(locator.locate()).rejects.toMatchObject({ kind: "notFound" });
	});
});
