import { z } from "zod";
import { NinjaInBrazilClient } from "../client.js";

export type ToolResult = {
  isError?: boolean;
  content: Array<{ type: "text"; text: string }>;
};

export function jsonResult(data: unknown): ToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
  };
}

export function errorResult(message: string): ToolResult {
  return {
    isError: true,
    content: [{ type: "text", text: message }],
  };
}

export function handleToolError(err: unknown): ToolResult {
  const message = err instanceof Error ? err.message : String(err);
  return errorResult(message);
}

export function guardWrite(client: NinjaInBrazilClient): ToolResult | null {
  if (client.config.readOnly) {
    return errorResult(
      "Operation rejected: Ninja in Brazil MCP server is running in read-only mode (NINJA_IN_BRAZIL_READ_ONLY=true).",
    );
  }
  return null;
}

export const SkillColorSchema = z.enum([
  "blue",
  "red",
  "violet",
  "green",
  "cyan",
]);

export const ExperienceSchema = z.object({
  title: z.string().min(1).describe("Job title or role."),
  company: z.string().min(1).describe("Company or organization name."),
  startDate: z.string().min(1).describe("Start date string (e.g. 2022-01)."),
  endDate: z
    .string()
    .optional()
    .describe("Optional end date string (omit or empty for present role)."),
  description: z
    .string()
    .optional()
    .describe("Role description (supports Markdown)."),
});

export const EducationSchema = z.object({
  college: z.string().min(1).describe("University or institution name."),
  major: z.string().min(1).describe("Degree, major, or field of study."),
  startDate: z.string().min(1).describe("Start date string (e.g. 2016-09)."),
  endDate: z
    .string()
    .optional()
    .describe("Optional end date string (e.g. 2020-05)."),
  description: z
    .string()
    .optional()
    .describe("Additional details (supports Markdown)."),
});

export const ProjectSchema = z.object({
  title: z.string().min(1).describe("Project title."),
  url: z.string().describe("Project URL (can be empty string if none)."),
  description: z
    .string()
    .describe("Project summary or highlights (supports Markdown)."),
});

export const SkillSchema = z.object({
  name: z.string().min(1).describe("Skill name (e.g. TypeScript, PostgreSQL)."),
  color: SkillColorSchema.describe(
    "Pill color: blue, red, violet, green, or cyan.",
  ),
});

export const ReorderInputShape = {
  site_id: z.string().min(1).describe("Target site ID."),
  from_index: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("0-based index to move from (use with to_index)."),
  to_index: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("0-based index to move to (use with from_index)."),
  order: z
    .array(z.number().int().nonnegative())
    .optional()
    .describe("Full permutation of existing 0-based indices."),
};
