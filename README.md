<div align="center">

# 🥷 Ninja in Brazil MCP

**The official [Model Context Protocol](https://modelcontextprotocol.io/) server that lets AI assistants (Claude, Cursor, Antigravity, and more) manage your Ninja in Brazil developer resume sites, experience, education, projects, and skills via the `/api/v1` REST API.**

[![Version](https://img.shields.io/badge/npm-v1.0.0-emerald.svg?style=flat-square)](https://www.npmjs.com/package/ninja-in-brazil-mcp)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg?style=flat-square)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-%E2%89%A518-339933.svg?style=flat-square)](https://nodejs.org/)
[![MCP](https://img.shields.io/badge/MCP-stdio-purple.svg?style=flat-square)](https://modelcontextprotocol.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

**[Manage your resume by talking to your AI assistant →](https://ninjainbrazil.com)**

</div>

---

## Why Ninja in Brazil MCP?

Keeping a resume site up to date means logging in, clicking through forms, and reordering entries by hand — every single time you land a job, learn a skill, or ship a project. With this MCP server, you just tell your AI assistant *"add my new role at Acme to my resume site"* or *"tailor my resume for this job description"*, and it reads, edits, reorders, and audits your sites through 32 purpose-built tools. A built-in read-only mode (`NINJA_IN_BRAZIL_READ_ONLY=true`) keeps production data safe while you experiment.

## At a Glance

| Capability | Details |
| --- | --- |
| **Transport** | stdio (`npx -y ninja-in-brazil-mcp`) |
| **Tools** | 32 — system, sites, and full CRUD + reorder + replace for experiences, education, projects, skills |
| **Resources** | 4 — `ninjainbrazil://me`, `sites`, `sites/{id}`, `sites/{id}/resume` (Markdown) |
| **Prompts** | 3 — `build_resume`, `tailor_resume`, `audit_resume` |
| **API** | [`/api/v1`](https://github.com/ninja-in-brazil/ninja-in-brazil-mcp) with `Authorization: Bearer nib_live_...` |
| **Safety** | Read-only mode enforced in both tool handlers and the HTTP client |

## Key Features

- **Full resume management:** list, get, create, update, and delete sites plus every section item; `reorder_*` tools support both `{ from_index, to_index }` moves and full index permutations, and `replace_*` tools swap an entire section array in one call.
- **Markdown resume export:** read `ninjainbrazil://sites/{id}/resume` (`text/markdown`) to get a rendered resume without leaving your editor.
- **Guided AI workflows:** the `build_resume`, `tailor_resume`, and `audit_resume` prompts walk your assistant through creating, job-targeting, and auditing a resume site.
- **Rich item schemas:** typed inputs for experiences, education, projects, and skills — including skill pill colors (`blue`, `red`, `violet`, `green`, `cyan`) and Markdown descriptions.
- **Read-only guardrail:** when `NINJA_IN_BRAZIL_READ_ONLY` is `true` or `1`, every mutating tool is rejected with a clear error.
- **Health & identity:** `check_health`, `get_me`, and `update_me` tools verify connectivity and manage your profile.

## Installation

Requires Node.js ≥ 18. The server is published on npm as [`ninja-in-brazil-mcp`](https://www.npmjs.com/package/ninja-in-brazil-mcp) — no install step needed, run it with `npx`:

```bash
npx -y ninja-in-brazil-mcp
```

You can also install it globally:

```bash
npm install -g ninja-in-brazil-mcp
ninja-in-brazil-mcp
```

### From Source

```bash
git clone https://github.com/ninja-in-brazil/ninja-in-brazil-mcp.git
cd ninja-in-brazil-mcp
npm install
npm run build
```

## Generating an API Token

1. Head to [`https://app.ninjainbrazil.com/settings`](https://app.ninjainbrazil.com/settings) and sign in.
2. Under **API Token**, click **Generate Token** to create a `nib_live_...` Bearer token.
3. Use **Regenerate** to rotate the token or **Revoke** to disable API/MCP access.

## Environment Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `NINJA_IN_BRAZIL_URL` | **Yes** | — | Base URL of your Ninja in Brazil instance (e.g. `https://app.ninjainbrazil.com`). |
| `NINJA_IN_BRAZIL_API_KEY` | **Yes** | — | Personal Bearer token (`nib_live_...`). |
| `NINJA_IN_BRAZIL_READ_ONLY` | No | `false` | When `true` or `1`, rejects all mutating tools. |
| `NINJA_IN_BRAZIL_TIMEOUT_MS` | No | `30000` | Per-request HTTP timeout in milliseconds. |

## MCP Client Configuration

```json
{
  "mcpServers": {
    "ninja-in-brazil": {
      "command": "npx",
      "args": ["-y", "ninja-in-brazil-mcp"],
      "env": {
        "NINJA_IN_BRAZIL_URL": "https://app.ninjainbrazil.com",
        "NINJA_IN_BRAZIL_API_KEY": "nib_live_your_token_here"
      }
    }
  }
}
```

## Quick Start

```bash
npx -y ninja-in-brazil-mcp
```

The server logs `[ninja-in-brazil-mcp] Server ready and listening on stdio.` once connected. Then ask your AI assistant to call `check_health` or `get_me` — or run the `build_resume` prompt to create your first resume site.

## Surface Overview

### Tools (32)
- **System (3)**: `check_health`, `get_me`, `update_me`
- **Sites (5)**: `list_sites`, `get_site`, `create_site`, `update_site`, `delete_site`
- **Experience (6)**: `list_experiences`, `add_experience`, `update_experience`, `delete_experience`, `reorder_experiences`, `replace_experiences`
- **Education (6)**: `list_educations`, `add_education`, `update_education`, `delete_education`, `reorder_educations`, `replace_educations`
- **Projects (6)**: `list_projects`, `add_project`, `update_project`, `delete_project`, `reorder_projects`, `replace_projects`
- **Skills (6)**: `list_skills`, `add_skill`, `update_skill`, `delete_skill`, `reorder_skills`, `replace_skills`

### Resources (`ninjainbrazil://`)
- `ninjainbrazil://me`
- `ninjainbrazil://sites`
- `ninjainbrazil://sites/{id}`
- `ninjainbrazil://sites/{id}/resume` (`text/markdown`)

### Prompts (3)
- `build_resume`
- `tailor_resume`
- `audit_resume`

## Development

```bash
npm run typecheck
npm run test
npm run build
```

## Related / Ecosystem

- **[Ninja in Brazil](https://ninjainbrazil.com)** — the hosted resume-site platform this server manages.
- **[Model Context Protocol](https://modelcontextprotocol.io/)** — the protocol this server implements.

## License

MIT — see [LICENSE](LICENSE).