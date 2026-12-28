import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { NinjaInBrazilClient } from "./client.js";
import { NinjaInBrazilConfig } from "./config.js";
import { registerPrompts } from "./prompts.js";
import { registerResources } from "./resources.js";
import { registerSectionTools } from "./tools/sections.js";
import { registerSiteTools } from "./tools/sites.js";
import { registerSystemTools } from "./tools/system.js";

export { NinjaInBrazilApiError, NinjaInBrazilClient } from "./client.js";
export { parseConfig, type NinjaInBrazilConfig } from "./config.js";
export * from "./types.js";

export function createNinjaInBrazilMcpServer(
  config: NinjaInBrazilConfig,
): McpServer {
  const client = new NinjaInBrazilClient(config);

  const server = new McpServer({
    name: "ninja-in-brazil-mcp",
    version: "1.0.1",
  });

  registerSystemTools(server, client);
  registerSiteTools(server, client);
  registerSectionTools(server, client);

  registerResources(server, client);
  registerPrompts(server);

  return server;
}
