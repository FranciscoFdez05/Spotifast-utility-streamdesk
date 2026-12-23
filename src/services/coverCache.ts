// Descarga las portadas y las guarda en memoria como data URL, listas para incrustar en un SVG.

import { coverCacheSize, coverRetryMs, coverTimeoutMs, maxCoverBytes } from "../config/constants";

export type CoverCacheOptions = {
	fetch: (url: string, init: { signal: AbortSignal }) => Promise<Response>;
	onError: (message: string) => void;
};

const supportedTypes = ["image/jpeg", "image/png"];

export class CoverCache {
	readonly #options: CoverCacheOptions;
	readonly #listeners = new Map<string, () => void>();
	readonly #covers = new Map<string, string>();
	readonly #pendingUrls = new Set<string>();
	readonly #retryAtMs = new Map<string, number>();

	constructor(options: CoverCacheOptions) {
		this.#options = options;
	}

	// Devuelve la portada si ya está descargada. Si no, la pide y avisa a los suscriptores al recibirla.
	public get(url: string): string | null {
		const cover = this.#covers.get(url);
		if (cover === undefined && !this.#pendingUrls.has(url) && Date.now() >= (this.#retryAtMs.get(url) ?? 0)) {
			void this.#load(url);
		}
		return cover ?? null;
	}

	public subscribe(id: string, listener: () => void): void {
		this.#listeners.set(id, listener);
	}

	public unsubscribe(id: string): void {
		this.#listeners.delete(id);
	}

	// Si falla no avisa a nadie: la tecla sigue con su icono y lo reintenta pasado un tiempo.
	async #load(url: string): Promise<void> {
		this.#pendingUrls.add(url);
		try {
			this.#store(url, await this.#download(url));
			this.#retryAtMs.delete(url);
		} catch (error) {
			this.#retryAtMs.set(url, Date.now() + coverRetryMs);
			this.#options.onError(`No se ha podido descargar la portada: ${String(error)}`);
			return;
		} finally {
			this.#pendingUrls.delete(url);
		}
		for (const listener of [...this.#listeners.values()]) {
			listener();
		}
	}

	async #download(url: string): Promise<string> {
		const response = await this.#options.fetch(url, { signal: AbortSignal.timeout(coverTimeoutMs) });
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`);
		}
		const type = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
		if (!supportedTypes.includes(type)) {
			throw new Error(`tipo de imagen no admitido "${type}"`);
		}
		const content = Buffer.from(await response.arrayBuffer());
		if (content.length > maxCoverBytes) {
			throw new Error("la imagen es demasiado grande");
		}
		return `data:${type};base64,${content.toString("base64")}`;
	}

	// Map conserva el orden de inserción, así que la primera clave es la portada más antigua.
	#store(url: string, cover: string): void {
		this.#covers.set(url, cover);
		if (this.#covers.size > coverCacheSize) {
			const [oldestUrl] = this.#covers.keys();
			this.#covers.delete(oldestUrl);
		}
	}
}
