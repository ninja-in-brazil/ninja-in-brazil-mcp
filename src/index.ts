import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { parseConfig } from "./config.js";
import { createNinjaInBrazilMcpServer } from "./server.js";

async function main() {
  try {
    const config = parseConfig(process.env);
    const server = createNinjaInBrazilMcpServer(config);
    const transport = new StdioServerTransport();

    process.stderr.write(
      `[ninja-in-brazil-mcp] Starting server connected to ${config.apiBaseUrl} (readOnly: ${config.readOnly})\n`,
    );

    await server.connect(transport);

    process.stderr.write(
      "[ninja-in-brazil-mcp] Server ready and listening on stdio.\n",
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[ninja-in-brazil-mcp] Fatal error: ${message}\n`);
    process.exit(1);
  }
}

main();
