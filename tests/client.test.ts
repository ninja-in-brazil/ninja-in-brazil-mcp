import { afterEach, describe, expect, it, vi } from "vitest";
import { NinjaInBrazilApiError, NinjaInBrazilClient } from "../src/client.js";
import { NinjaInBrazilConfig } from "../src/config.js";

const baseConfig: NinjaInBrazilConfig = {
  originUrl: "http://localhost:3000",
  apiBaseUrl: "http://localhost:3000/api/v1",
  apiKey: "nib_live_secret",
  readOnly: false,
  timeoutMs: 5000,
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("NinjaInBrazilClient", () => {
  it("calls /health without Authorization header", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ status: "ok", service: "ninja-in-brazil", version: "1.0.0" }),
        { status: 200 },
      ),
    );

    const client = new NinjaInBrazilClient(baseConfig);
    const res = await client.health();

    expect(res.status).toBe("ok");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3000/api/v1/health");
    expect((init?.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it("sends Bearer token for authenticated requests", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ sites: [] }), { status: 200 }),
    );

    const client = new NinjaInBrazilClient(baseConfig);
    const res = await client.listSites();

    expect(res.sites).toEqual([]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3000/api/v1/sites");
    expect((init?.headers as Record<string, string>).Authorization).toBe(
      "Bearer nib_live_secret",
    );
  });

  it("blocks mutations in read-only mode", async () => {
    const client = new NinjaInBrazilClient({ ...baseConfig, readOnly: true });
    await expect(
      client.createSite({ name: "Test", subdomain: "test" }),
    ).rejects.toThrow(/read-only mode/i);
    await expect(
      client.addSectionItem("s1", "skills", { name: "TS", color: "blue" }),
    ).rejects.toThrow(NinjaInBrazilApiError);
  });

  it("surfaces API error messages and status codes", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Site not found" }), {
        status: 404,
      }),
    );

    const client = new NinjaInBrazilClient(baseConfig);
    await expect(client.getSite("missing")).rejects.toMatchObject({
      name: "NinjaInBrazilApiError",
      message: "Site not found",
      statusCode: 404,
    });
  });

  it("supports granular section add/update/reorder/delete/replace", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      new Response(JSON.stringify({ section: "skills", items: [] }), {
        status: 200,
      }),
    );

    const client = new NinjaInBrazilClient(baseConfig);
    await client.addSectionItem("site-1", "skills", { name: "Go", color: "cyan" }, 0);
    await client.updateSectionItem("site-1", "skills", 0, { color: "green" });
    await client.reorderSectionItems("site-1", "skills", {
      fromIndex: 0,
      toIndex: 1,
    });
    await client.replaceSectionItems("site-1", "skills", [
      { name: "TypeScript", color: "blue" },
    ]);
    await client.deleteSectionItem("site-1", "skills", 0);

    expect(fetchMock.mock.calls.map(([u, i]) => `${i?.method} ${u}`)).toEqual([
      "POST http://localhost:3000/api/v1/sites/site-1/skills",
      "PATCH http://localhost:3000/api/v1/sites/site-1/skills/0",
      "POST http://localhost:3000/api/v1/sites/site-1/skills/reorder",
      "PUT http://localhost:3000/api/v1/sites/site-1/skills",
      "DELETE http://localhost:3000/api/v1/sites/site-1/skills/0",
    ]);
  });
});
