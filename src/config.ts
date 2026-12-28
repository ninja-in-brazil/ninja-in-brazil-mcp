export interface NinjaInBrazilConfig {
  originUrl: string;
  apiBaseUrl: string;
  apiKey: string;
  readOnly: boolean;
  timeoutMs: number;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = parseInt(raw, 10);
  return Number.isNaN(parsed) || parsed <= 0 ? fallback : parsed;
}

function parseBooleanFlag(raw: string | undefined): boolean {
  const normalized = raw?.trim().toLowerCase();
  return normalized === "true" || normalized === "1";
}

export function parseConfig(
  env: NodeJS.ProcessEnv = process.env,
): NinjaInBrazilConfig {
  const rawUrl = env.NINJA_IN_BRAZIL_URL?.trim();
  if (!rawUrl) {
    throw new Error(
      "Missing required environment variable: NINJA_IN_BRAZIL_URL (e.g. http://localhost:3000 or https://ninjainbrazil.com)",
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(
      `Invalid URL format in NINJA_IN_BRAZIL_URL: "${rawUrl}"`,
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(
      `Unsupported URL protocol in NINJA_IN_BRAZIL_URL: "${parsed.protocol}" (expected http: or https:)`,
    );
  }

  const apiKey = env.NINJA_IN_BRAZIL_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Missing required environment variable: NINJA_IN_BRAZIL_API_KEY (generate a personal token in Ninja in Brazil under Settings -> API Token)",
    );
  }

  const originUrl = parsed.origin;

  // Normalize path so apiBaseUrl always ends with /api/v1
  let path = parsed.pathname.replace(/\/+$/, "");
  if (path.endsWith("/api/v1")) {
    // already includes /api/v1
  } else if (path.endsWith("/api")) {
    path = `${path}/v1`;
  } else if (path === "" || path === "/") {
    path = "/api/v1";
  } else {
    path = `${path}/api/v1`;
  }

  const apiBaseUrl = `${originUrl}${path}`;

  return {
    originUrl,
    apiBaseUrl,
    apiKey,
    readOnly: parseBooleanFlag(env.NINJA_IN_BRAZIL_READ_ONLY),
    timeoutMs: parsePositiveInt(env.NINJA_IN_BRAZIL_TIMEOUT_MS, 30000),
  };
}
