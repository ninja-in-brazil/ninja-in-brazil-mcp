import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { NinjaInBrazilClient } from "../client.js";
import { guardWrite, handleToolError, jsonResult } from "./helpers.js";

export function registerSiteTools(
  server: McpServer,
  client: NinjaInBrazilClient,
): void {
  server.tool(
    "list_sites",
    "List all resume sites owned by the authenticated account.",
    {},
    async () => {
      try {
        return jsonResult(await client.listSites());
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    "get_site",
    "Retrieve a single resume site by ID, including profile, contact, appearance, and all resume sections.",
    {
      site_id: z.string().min(1).describe("Site ID."),
    },
    async ({ site_id }) => {
      try {
        return jsonResult(await client.getSite(site_id));
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    "create_site",
    "Create a new resume site under the authenticated account.",
    {
      name: z.string().min(1).describe("Display name of the site."),
      subdomain: z
        .string()
        .min(1)
        .describe("Unique subdomain slug (e.g. jane-doe)."),
      description: z
        .string()
        .optional()
        .describe("Short site description or tagline."),
    },
    async ({ name, subdomain, description }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(
          await client.createSite({ name, subdomain, description }),
        );
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    "update_site",
    "Update metadata, personal profile, contact links, or appearance fields on a resume site.",
    {
      site_id: z.string().min(1).describe("Site ID."),
      name: z.string().nullable().optional(),
      description: z.string().nullable().optional(),
      subdomain: z.string().nullable().optional(),
      customDomain: z.string().nullable().optional(),
      font: z.string().optional(),
      first_name: z.string().nullable().optional(),
      last_name: z.string().nullable().optional(),
      headline: z.string().nullable().optional(),
      location: z.string().nullable().optional(),
      email: z.string().nullable().optional(),
      phone: z.string().nullable().optional(),
      website: z.string().nullable().optional(),
      linkedin: z.string().nullable().optional(),
      github: z.string().nullable().optional(),
      google_tag: z.string().nullable().optional(),
      inspectlet: z.string().nullable().optional(),
      message404: z.string().nullable().optional(),
    },
    async ({ site_id, ...fields }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(await client.updateSite(site_id, fields));
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    "delete_site",
    "Permanently delete a resume site owned by the authenticated account.",
    {
      site_id: z.string().min(1).describe("Site ID to delete."),
    },
    async ({ site_id }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(await client.deleteSite(site_id));
      } catch (err) {
        return handleToolError(err);
      }
    },
  );
}
