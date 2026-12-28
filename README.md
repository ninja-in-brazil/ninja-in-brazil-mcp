# Ninja in Brazil MCP

Official [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for **Ninja in Brazil**, enabling AI assistants (Antigravity, Claude Desktop, Claude Code, Cursor) to manage developer resume sites, personal profile data, experience, education, projects, and skills via the `/api/v1` REST API.

## Installation & Build

```bash
cd ~/src/ninja-in-brazil-mcp
npm install
npm run build
```

## Generating an API Token

1. Sign in to Ninja in Brazil and open **Settings** (`http://app.localhost:3000/settings` in local dev).
2. Under **API Token**, click **Generate Token** to create a `nib_live_...` Bearer token.
3. Use **Regenerate** to rotate the token or **Revoke** to disable API/MCP access.

## Environment Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `NINJA_IN_BRAZIL_URL` | **Yes** | — | Base URL of your Ninja in Brazil instance (e.g. `http://localhost:3000`). |
| `NINJA_IN_BRAZIL_API_KEY` | **Yes** | — | Personal Bearer token (`nib_live_...`). |
| `NINJA_IN_BRAZIL_READ_ONLY` | No | `false` | When `true` or `1`, rejects all mutating tools. |
| `NINJA_IN_BRAZIL_TIMEOUT_MS` | No | `30000` | Per-request HTTP timeout in milliseconds. |

## MCP Client Configuration

```json
{
  "mcpServers": {
    "ninja-in-brazil": {
      "command": "node",
      "args": ["/Users/leonid/src/ninja-in-brazil-mcp/dist/index.js"],
      "env": {
        "NINJA_IN_BRAZIL_URL": "http://localhost:3000",
        "NINJA_IN_BRAZIL_API_KEY": "nib_live_your_token_here"
      }
    }
  }
}
```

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
