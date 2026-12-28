import { describe, expect, it } from "vitest";
import { parseConfig } from "../src/config.js";

describe("parseConfig", () => {
  it("normalizes base URL to end with /api/v1", () => {
    const cfg = parseConfig({
      NINJA_IN_BRAZIL_URL: "http://localhost:3000/",
      NINJA_IN_BRAZIL_API_KEY: "nib_live_test123",
    });

    expect(cfg.originUrl).toBe("http://localhost:3000");
    expect(cfg.apiBaseUrl).toBe("http://localhost:3000/api/v1");
    expect(cfg.apiKey).toBe("nib_live_test123");
    expect(cfg.readOnly).toBe(false);
    expect(cfg.timeoutMs).toBe(30000);
  });

  it("preserves existing /api/v1 suffix and upgrades /api", () => {
    const withV1 = parseConfig({
      NINJA_IN_BRAZIL_URL: "https://ninjainbrazil.com/api/v1/",
      NINJA_IN_BRAZIL_API_KEY: "nib_live_abc",
    });
    expect(withV1.apiBaseUrl).toBe("https://ninjainbrazil.com/api/v1");

    const withApi = parseConfig({
      NINJA_IN_BRAZIL_URL: "https://ninjainbrazil.com/api",
      NINJA_IN_BRAZIL_API_KEY: "nib_live_abc",
    });
    expect(withApi.apiBaseUrl).toBe("https://ninjainbrazil.com/api/v1");
  });

  it("parses readOnly and timeoutMs flags", () => {
    const cfg = parseConfig({
      NINJA_IN_BRAZIL_URL: "http://localhost:3000",
      NINJA_IN_BRAZIL_API_KEY: "nib_live_abc",
      NINJA_IN_BRAZIL_READ_ONLY: "true",
      NINJA_IN_BRAZIL_TIMEOUT_MS: "5000",
    });

    expect(cfg.readOnly).toBe(true);
    expect(cfg.timeoutMs).toBe(5000);
  });

  it("throws when required env vars are missing", () => {
    expect(() => parseConfig({})).toThrow(/NINJA_IN_BRAZIL_URL/);
    expect(() =>
      parseConfig({ NINJA_IN_BRAZIL_URL: "http://localhost:3000" }),
    ).toThrow(/NINJA_IN_BRAZIL_API_KEY/);
  });

  it("throws for invalid URLs or unsupported protocols", () => {
    expect(() =>
      parseConfig({
        NINJA_IN_BRAZIL_URL: "not-a-url",
        NINJA_IN_BRAZIL_API_KEY: "nib_live_abc",
      }),
    ).toThrow(/Invalid URL/);

    expect(() =>
      parseConfig({
        NINJA_IN_BRAZIL_URL: "ftp://example.com",
        NINJA_IN_BRAZIL_API_KEY: "nib_live_abc",
      }),
    ).toThrow(/Unsupported URL protocol/);
  });
});
