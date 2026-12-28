import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerPrompts(server: McpServer): void {
  server.prompt(
    "build_resume",
    "Guided workflow to create or populate a complete developer resume site in Ninja in Brazil.",
    {
      site_id: z
        .string()
        .optional()
        .describe("Existing site ID to populate (omit to create a new site)."),
      target_role: z
        .string()
        .optional()
        .describe("Target job title or specialization."),
    },
    ({ site_id, target_role }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              site_id
                ? `Help me populate my Ninja in Brazil resume site (ID: ${site_id}).`
                : "Help me create a new Ninja in Brazil resume site and populate it from scratch.",
              target_role ? `Target role: ${target_role}.` : "",
              "",
              "Steps:",
              "1. Inspect existing sites with `list_sites` (or `get_site` if an ID was given).",
              "2. Collect missing personal info, headline, contact links, experience, education, projects, and skills from me.",
              "3. Apply updates using `update_site` and the granular `add_experience`, `add_education`, `add_project`, and `add_skill` tools.",
              "4. Confirm the final resume using `ninjainbrazil://sites/{id}/resume`.",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        },
      ],
    }),
  );

  server.prompt(
    "tailor_resume",
    "Review an existing Ninja in Brazil resume site against a target job description and propose targeted improvements.",
    {
      site_id: z.string().min(1).describe("Site ID to tailor."),
      job_description: z
        .string()
        .min(1)
        .describe("Target job description or key requirements."),
    },
    ({ site_id, job_description }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Tailor my Ninja in Brazil resume site (ID: ${site_id}) for the following job description:`,
              "",
              job_description,
              "",
              "Steps:",
              "1. Call `get_site` to inspect the current headline, summary, experience, projects, and skills.",
              "2. Identify gaps and propose specific rewrites, keyword alignment, and reordering (`reorder_experiences`, `reorder_skills`, `reorder_projects`).",
              "3. Wait for my confirmation before applying edits with `update_site`, `update_experience`, `update_project`, or `update_skill`.",
            ].join("\n"),
          },
        },
      ],
    }),
  );

  server.prompt(
    "audit_resume",
    "Audit a Ninja in Brazil resume site for completeness, clarity, formatting, and impact.",
    {
      site_id: z.string().min(1).describe("Site ID to audit."),
    },
    ({ site_id }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Perform a thorough audit of my Ninja in Brazil resume site (ID: ${site_id}).`,
              "",
              "1. Fetch the site via `get_site`.",
              "2. Check for missing contact/social links, weak or unquantified experience bullets, inconsistent date formats, missing project URLs, and skill balance.",
              "3. Provide a prioritized checklist of concrete improvements I can approve.",
            ].join("\n"),
          },
        },
      ],
    }),
  );
}
