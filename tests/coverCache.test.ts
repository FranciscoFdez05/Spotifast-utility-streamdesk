import { describe, expect, it, vi } from "vitest";

import { CoverCache } from "../src/services/coverCache";

const url = "https://i.scdn.co/image/abc";
const createResponse = (type = "image/jpeg", status = 200) => new Response("foto", { status, headers: { "content-type": type } });

function createCache(respond: () => Promise<Response>) {
	const fetch = vi.fn(respond);
	const onError = vi.fn();
	const listener = vi.fn();
	const cache = new CoverCache({ fetch, onError });
	cache.subscribe("tecla", listener);
	return { cache, fetch, onError, listener };
}

describe("CoverCache", () => {
	it("descarga cada portada una sola vez y avisa al recibirla", async () => {
		const { cache, fetch, listener } = createCache(async () => createResponse());
		expect(cache.get(url)).toBeNull();
		expect(cache.get(url)).toBeNull();

		await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());
		expect(cache.get(url)).toBe(`data:image/jpeg;base64,${Buffer.from("foto").toString("base64")}`);
		expect(fetch).toHaveBeenCalledOnce();
	});

	it.each([
		["un error HTTP", async () => createResponse("image/jpeg", 404)],
		["un contenido que no es imagen", async () => createResponse("text/html")],
		["un fallo de red", () => Promise.reject(new Error("sin red"))],
	])("con %s no avisa a la tecla y espera antes de reintentar", async (...[, respond]) => {
		const { cache, fetch, onError, listener } = createCache(respond);
		cache.get(url);
		await vi.waitFor(() => expect(onError).toHaveBeenCalledOnce());

		expect(listener).not.toHaveBeenCalled();
		expect(cache.get(url)).toBeNull();
		expect(fetch).toHaveBeenCalledOnce();

		const now = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 31_000);
		cache.get(url);
		now.mockRestore();
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it("descarta las portadas más antiguas", async () => {
		const { cache, fetch, listener } = createCache(async () => createResponse());
		for (let index = 0; index <= 40; index++) {
			cache.get(`${url}${index}`);
		}
		await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(41));

		expect(cache.get(`${url}40`)).not.toBeNull();
		expect(cache.get(`${url}0`)).toBeNull();
		expect(fetch).toHaveBeenCalledTimes(42);
	});
});
