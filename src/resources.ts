import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { NinjaInBrazilClient } from "./client.js";
import { SiteRecord } from "./types.js";

function formatResumeMarkdown(site: SiteRecord): string {
  const fullName = [site.first_name, site.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();
  const title = fullName || site.name || site.subdomain || site.id;

  const lines: string[] = [`# ${title}`];
  if (site.headline) lines.push("", `**${site.headline}**`);

  const contacts = [
    site.location && `Location: ${site.location}`,
    site.email && `Email: ${site.email}`,
    site.phone && `Phone: ${site.phone}`,
    site.website && `Website: ${site.website}`,
    site.linkedin && `LinkedIn: ${site.linkedin}`,
    site.github && `GitHub: ${site.github}`,
  ].filter(Boolean) as string[];
  if (contacts.length > 0) {
    lines.push("", contacts.join(" | "));
  }

  if (site.description) {
    lines.push("", "## Summary", "", site.description);
  }

  if (Array.isArray(site.experience) && site.experience.length > 0) {
    lines.push("", "## Experience");
    for (const exp of site.experience) {
      const range = `${exp.startDate} – ${exp.endDate || "Present"}`;
      lines.push("", `### ${exp.title} — ${exp.company}`, `*${range}*`);
      if (exp.description) lines.push("", exp.description);
    }
  }

  if (Array.isArray(site.education) && site.education.length > 0) {
    lines.push("", "## Education");
    for (const edu of site.education) {
      const range = `${edu.startDate} – ${edu.endDate || "Present"}`;
      lines.push("", `### ${edu.major} — ${edu.college}`, `*${range}*`);
      if (edu.description) lines.push("", edu.description);
    }
  }

  if (Array.isArray(site.projects) && site.projects.length > 0) {
    lines.push("", "## Projects");
    for (const proj of site.projects) {
      const heading = proj.url ? `[${proj.title}](${proj.url})` : proj.title;
      lines.push("", `### ${heading}`);
      if (proj.description) lines.push("", proj.description);
    }
  }

  if (Array.isArray(site.skills) && site.skills.length > 0) {
    lines.push(
      "",
      "## Skills",
      "",
      site.skills.map((s) => `\`${s.name}\``).join(", "),
    );
  }

  return lines.join("\n") + "\n";
}

export function registerResources(
  server: McpServer,
  client: NinjaInBrazilClient,
): void {
  server.resource(
    "me",
    "ninjainbrazil://me",
    {
      description: "Authenticated Ninja in Brazil user profile.",
      mimeType: "application/json",
    },
    async (uri) => {
      const data = await client.getMe();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(data, null, 2),
          },
        ],
      };
    },
  );

  server.resource(
    "sites",
    "ninjainbrazil://sites",
    {
      description: "List of resume sites owned by the authenticated user.",
      mimeType: "application/json",
    },
    async (uri) => {
      const data = await client.listSites();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(data, null, 2),
          },
        ],
      };
    },
  );

  server.resource(
    "site",
    new ResourceTemplate("ninjainbrazil://sites/{id}", { list: undefined }),
    {
      description: "Full JSON data for a specific resume site.",
      mimeType: "application/json",
    },
    async (uri, variables) => {
      const id = String(variables.id);
      const data = await client.getSite(id);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(data, null, 2),
          },
        ],
      };
    },
  );

  server.resource(
    "site-resume",
    new ResourceTemplate("ninjainbrazil://sites/{id}/resume", {
      list: undefined,
    }),
    {
      description: "Formatted Markdown resume rendered from a site.",
      mimeType: "text/markdown",
    },
    async (uri, variables) => {
      const id = String(variables.id);
      const { site } = await client.getSite(id);
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "text/markdown",
            text: formatResumeMarkdown(site),
          },
        ],
      };
    },
  );
}
