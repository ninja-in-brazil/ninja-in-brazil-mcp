import { NinjaInBrazilConfig } from "./config.js";
import {
  ApiUser,
  CreateSiteInput,
  HealthResponse,
  ReorderInput,
  SectionItemMap,
  SectionKey,
  SectionListResponse,
  SectionMutateResponse,
  SiteRecord,
  UpdateSiteInput,
} from "./types.js";

export class NinjaInBrazilApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = "NinjaInBrazilApiError";
  }
}

export class NinjaInBrazilClient {
  public readonly config: NinjaInBrazilConfig;

  constructor(config: NinjaInBrazilConfig) {
    this.config = config;
  }

  private assertWritable(): void {
    if (this.config.readOnly) {
      throw new NinjaInBrazilApiError(
        "Server is running in read-only mode (NINJA_IN_BRAZIL_READ_ONLY=true).",
        403,
      );
    }
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    requireAuth = true,
  ): Promise<T> {
    const url = `${this.config.apiBaseUrl}${path}`;
    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (requireAuth) {
      headers.Authorization = `Bearer ${this.config.apiKey}`;
    }

    const init: RequestInit = {
      method,
      headers,
      signal: AbortSignal.timeout(this.config.timeoutMs),
    };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetch(url, init);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new NinjaInBrazilApiError(
        `Failed to connect to Ninja in Brazil at ${this.config.apiBaseUrl} (${msg}).`,
      );
    }

    const text = await response.text();
    let parsed: Record<string, unknown> | null = null;
    if (text.length > 0) {
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        parsed = { error: text };
      }
    }

    if (!response.ok) {
      const errorMsg =
        typeof parsed?.error === "string"
          ? parsed.error
          : `HTTP ${response.status} ${response.statusText}`;
      throw new NinjaInBrazilApiError(errorMsg, response.status);
    }

    return parsed as T;
  }

  async health(): Promise<HealthResponse> {
    return this.request<HealthResponse>("GET", "/health", undefined, false);
  }

  async getMe(): Promise<{ user: ApiUser }> {
    return this.request<{ user: ApiUser }>("GET", "/me");
  }

  async updateMe(input: {
    name?: string;
    email?: string;
  }): Promise<{ user: ApiUser }> {
    this.assertWritable();
    return this.request<{ user: ApiUser }>("PATCH", "/me", input);
  }

  async listSites(): Promise<{ sites: SiteRecord[] }> {
    return this.request<{ sites: SiteRecord[] }>("GET", "/sites");
  }

  async getSite(siteId: string): Promise<{ site: SiteRecord }> {
    return this.request<{ site: SiteRecord }>(
      "GET",
      `/sites/${encodeURIComponent(siteId)}`,
    );
  }

  async createSite(input: CreateSiteInput): Promise<{ site: SiteRecord }> {
    this.assertWritable();
    return this.request<{ site: SiteRecord }>("POST", "/sites", input);
  }

  async updateSite(
    siteId: string,
    input: UpdateSiteInput,
  ): Promise<{ site: SiteRecord }> {
    this.assertWritable();
    return this.request<{ site: SiteRecord }>(
      "PATCH",
      `/sites/${encodeURIComponent(siteId)}`,
      input,
    );
  }

  async deleteSite(siteId: string): Promise<{ deleted: SiteRecord }> {
    this.assertWritable();
    return this.request<{ deleted: SiteRecord }>(
      "DELETE",
      `/sites/${encodeURIComponent(siteId)}`,
    );
  }

  async listSectionItems<K extends SectionKey>(
    siteId: string,
    section: K,
  ): Promise<SectionListResponse<SectionItemMap[K]>> {
    return this.request<SectionListResponse<SectionItemMap[K]>>(
      "GET",
      `/sites/${encodeURIComponent(siteId)}/${section}`,
    );
  }

  async addSectionItem<K extends SectionKey>(
    siteId: string,
    section: K,
    item: SectionItemMap[K],
    index?: number,
  ): Promise<SectionMutateResponse<SectionItemMap[K]>> {
    this.assertWritable();
    const payload = index === undefined ? { item } : { item, index };
    return this.request<SectionMutateResponse<SectionItemMap[K]>>(
      "POST",
      `/sites/${encodeURIComponent(siteId)}/${section}`,
      payload,
    );
  }

  async updateSectionItem<K extends SectionKey>(
    siteId: string,
    section: K,
    index: number,
    patch: Partial<SectionItemMap[K]>,
  ): Promise<SectionMutateResponse<SectionItemMap[K]>> {
    this.assertWritable();
    return this.request<SectionMutateResponse<SectionItemMap[K]>>(
      "PATCH",
      `/sites/${encodeURIComponent(siteId)}/${section}/${index}`,
      patch,
    );
  }

  async deleteSectionItem<K extends SectionKey>(
    siteId: string,
    section: K,
    index: number,
  ): Promise<SectionMutateResponse<SectionItemMap[K]>> {
    this.assertWritable();
    return this.request<SectionMutateResponse<SectionItemMap[K]>>(
      "DELETE",
      `/sites/${encodeURIComponent(siteId)}/${section}/${index}`,
    );
  }

  async replaceSectionItems<K extends SectionKey>(
    siteId: string,
    section: K,
    items: SectionItemMap[K][],
  ): Promise<SectionListResponse<SectionItemMap[K]>> {
    this.assertWritable();
    return this.request<SectionListResponse<SectionItemMap[K]>>(
      "PUT",
      `/sites/${encodeURIComponent(siteId)}/${section}`,
      { items },
    );
  }

  async reorderSectionItems<K extends SectionKey>(
    siteId: string,
    section: K,
    input: ReorderInput,
  ): Promise<SectionListResponse<SectionItemMap[K]>> {
    this.assertWritable();
    return this.request<SectionListResponse<SectionItemMap[K]>>(
      "POST",
      `/sites/${encodeURIComponent(siteId)}/${section}/reorder`,
      input,
    );
  }
}
