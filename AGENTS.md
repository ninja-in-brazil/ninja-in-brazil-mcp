# Agent Guidelines

This repository implements the Model Context Protocol (MCP) server for **Ninja in Brazil**.

- All mutations go through `/api/v1/*` with `Authorization: Bearer nib_live_...`.
- Never expose token minting or revocation tools on the MCP surface.
- Respect `NINJA_IN_BRAZIL_READ_ONLY` in both tool handlers (`guardWrite`) and `NinjaInBrazilClient` (`assertWritable`).
- Keep types in `src/types.ts` aligned with `ninja-in-brazil/types/index.ts`.
