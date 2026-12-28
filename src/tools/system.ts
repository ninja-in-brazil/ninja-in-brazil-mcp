import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { NinjaInBrazilClient } from "../client.js";
import { guardWrite, handleToolError, jsonResult } from "./helpers.js";

export function registerSystemTools(
  server: McpServer,
  client: NinjaInBrazilClient,
): void {
  server.tool(
    "check_health",
    "Check connectivity and health of the configured Ninja in Brazil server.",
    {},
    async () => {
      try {
        return jsonResult(await client.health());
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    "get_me",
    "Retrieve the authenticated Ninja in Brazil account profile.",
    {},
    async () => {
      try {
        return jsonResult(await client.getMe());
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    "update_me",
    "Update the authenticated account's display name and/or email address.",
    {
      name: z.string().max(32).optional().describe("Display name (max 32 chars)."),
      email: z.string().email().optional().describe("Account email address."),
    },
    async ({ name, email }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        const payload: { name?: string; email?: string } = {};
        if (name !== undefined) payload.name = name;
        if (email !== undefined) payload.email = email;
        return jsonResult(await client.updateMe(payload));
      } catch (err) {
        return handleToolError(err);
      }
    },
  );
}
