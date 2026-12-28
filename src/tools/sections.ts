import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { NinjaInBrazilClient } from "../client.js";
import { SectionItemMap, SectionKey } from "../types.js";
import {
  EducationSchema,
  ExperienceSchema,
  ProjectSchema,
  ReorderInputShape,
  SkillSchema,
  errorResult,
  guardWrite,
  handleToolError,
  jsonResult,
} from "./helpers.js";

function registerSectionCrud<K extends SectionKey>(
  server: McpServer,
  client: NinjaInBrazilClient,
  opts: {
    section: K;
    singular: string;
    plural: string;
    schema: z.ZodObject<z.ZodRawShape>;
  },
): void {
  const { section, singular, plural, schema } = opts;

  server.tool(
    `list_${plural}`,
    `List all ${plural} on a resume site.`,
    { site_id: z.string().min(1).describe("Site ID.") },
    async ({ site_id }) => {
      try {
        return jsonResult(await client.listSectionItems(site_id, section));
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    `add_${singular}`,
    `Add a new ${singular} item to a resume site (appends by default, or inserts at index).`,
    {
      site_id: z.string().min(1).describe("Site ID."),
      item: schema.describe(`${singular} item to add.`),
      index: z
        .number()
        .int()
        .nonnegative()
        .optional()
        .describe("Optional 0-based index at which to insert the item."),
    },
    async ({ site_id, item, index }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(
          await client.addSectionItem(
            site_id,
            section,
            item as SectionItemMap[K],
            index,
          ),
        );
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    `update_${singular}`,
    `Update an existing ${singular} item by its 0-based index on a resume site.`,
    {
      site_id: z.string().min(1).describe("Site ID."),
      index: z.number().int().nonnegative().describe("0-based item index."),
      patch: schema
        .partial()
        .describe(`Partial fields to update on the ${singular} item.`),
    },
    async ({ site_id, index, patch }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(
          await client.updateSectionItem(
            site_id,
            section,
            index,
            patch as Partial<SectionItemMap[K]>,
          ),
        );
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    `delete_${singular}`,
    `Delete a ${singular} item by its 0-based index from a resume site.`,
    {
      site_id: z.string().min(1).describe("Site ID."),
      index: z.number().int().nonnegative().describe("0-based item index."),
    },
    async ({ site_id, index }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(
          await client.deleteSectionItem(site_id, section, index),
        );
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    `reorder_${plural}`,
    `Reorder ${plural} on a resume site using either { from_index, to_index } or a full index permutation { order }.`,
    ReorderInputShape,
    async ({ site_id, from_index, to_index, order }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        if (order !== undefined) {
          return jsonResult(
            await client.reorderSectionItems(site_id, section, { order }),
          );
        }
        if (from_index !== undefined && to_index !== undefined) {
          return jsonResult(
            await client.reorderSectionItems(site_id, section, {
              fromIndex: from_index,
              toIndex: to_index,
            }),
          );
        }
        return errorResult(
          "Provide either `order` or both `from_index` and `to_index`.",
        );
      } catch (err) {
        return handleToolError(err);
      }
    },
  );

  server.tool(
    `replace_${plural}`,
    `Replace the entire ${plural} array on a resume site.`,
    {
      site_id: z.string().min(1).describe("Site ID."),
      items: z.array(schema).describe(`Full list of ${plural} to set.`),
    },
    async ({ site_id, items }) => {
      const blocked = guardWrite(client);
      if (blocked) return blocked;
      try {
        return jsonResult(
          await client.replaceSectionItems(
            site_id,
            section,
            items as SectionItemMap[K][],
          ),
        );
      } catch (err) {
        return handleToolError(err);
      }
    },
  );
}

export function registerSectionTools(
  server: McpServer,
  client: NinjaInBrazilClient,
): void {
  registerSectionCrud(server, client, {
    section: "experience",
    singular: "experience",
    plural: "experiences",
    schema: ExperienceSchema,
  });

  registerSectionCrud(server, client, {
    section: "education",
    singular: "education",
    plural: "educations",
    schema: EducationSchema,
  });

  registerSectionCrud(server, client, {
    section: "projects",
    singular: "project",
    plural: "projects",
    schema: ProjectSchema,
  });

  registerSectionCrud(server, client, {
    section: "skills",
    singular: "skill",
    plural: "skills",
    schema: SkillSchema,
  });
}
