import { describe, expect, it } from "vitest";
import { createNinjaInBrazilMcpServer } from "../src/server.js";

describe("createNinjaInBrazilMcpServer", () => {
  it("instantiates cleanly with valid config", () => {
    const server = createNinjaInBrazilMcpServer({
      originUrl: "http://localhost:3000",
      apiBaseUrl: "http://localhost:3000/api/v1",
      apiKey: "nib_live_test",
      readOnly: false,
      timeoutMs: 10000,
    });

    expect(server).toBeDefined();
  });

  it("registers all 32 tools, 4 resources, and 3 prompts", () => {
    const server = createNinjaInBrazilMcpServer({
      originUrl: "http://localhost:3000",
      apiBaseUrl: "http://localhost:3000/api/v1",
      apiKey: "nib_live_test",
      readOnly: false,
      timeoutMs: 10000,
    }) as unknown as {
      _registeredTools: Record<string, unknown>;
      _registeredResources: Record<string, unknown>;
      _registeredResourceTemplates: Record<string, unknown>;
      _registeredPrompts: Record<string, unknown>;
    };

    const toolNames = Object.keys(server._registeredTools);
    expect(toolNames).toHaveLength(32);
    expect(toolNames).toContain("check_health");
    expect(toolNames).toContain("get_me");
    expect(toolNames).toContain("list_sites");
    expect(toolNames).toContain("add_experience");
    expect(toolNames).toContain("reorder_skills");
    expect(toolNames).toContain("replace_projects");

    const resourceCount =
      Object.keys(server._registeredResources).length +
      Object.keys(server._registeredResourceTemplates).length;
    expect(resourceCount).toBe(4);

    const promptNames = Object.keys(server._registeredPrompts);
    expect(promptNames.sort()).toEqual([
      "audit_resume",
      "build_resume",
      "tailor_resume",
    ]);
  });
});
