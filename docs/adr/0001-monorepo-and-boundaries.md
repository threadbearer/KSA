# ADR-0001: Monorepo Layout and Package Boundaries

- **Status:** Accepted
- **Date:** 2026-11-30

## Context

Knight Shift Agents spans a Next.js web application, a stateful real-time WebSocket voice orchestrator, shared AI agent orchestration logic, an MCP server, a Python document/OCR service, and PostgreSQL/Supabase migrations. Keeping everything inside a single Next.js `src/` tree couples long-lived WebSocket voice sessions to serverless HTTP timeouts and makes agent tool logic hard to test or reuse across voice, SMS, web chat, and MCP.

## Options Considered

1. **Single Next.js monolith:** Simple initially, but cannot host stateful 20 ms μ-law WebSocket streams cleanly and mixes web routing with core agent turn/tool logic.
2. **Separate polyrepos per service:** Strong isolation, but slows cross-cutting schema/type changes and duplicates tool definitions and authorization rules.
3. **npm workspaces monorepo + isolated Python service (`services/docs`):** Shares TypeScript domain logic (`@ksa/agent-core`) across web, voice, and MCP while keeping stateful voice streaming (`apps/orchestrator`) and Python OCR/RAG (`services/docs`) independently deployable.

## Decision

Adopt an npm workspaces monorepo (`apps/*`, `packages/*`) alongside a standalone `services/docs` Python (`uv`/FastAPI) service and `supabase/` schema directory:

- `packages/agent-core` owns `ModelProvider`, versioned/hashed prompts, per-tool Zod modules, `authorize()`, and HITL state transitions. It has no Next.js or Twilio transport dependencies.
- `packages/mcp` exposes `agent-core` tools over MCP using the exact same `authorize()` boundary.
- `apps/web` owns HTTP/SSR, auth (`withApiAuth`), webhooks, and portal UI.
- `apps/orchestrator` owns real-time WebSocket call state (`CallController`) and voice engine adapters, delegating reasoning and tool calls to `agent-core`.
- `services/docs` owns PDF/photo OCR, chunking, hybrid retrieval, and deterministic reconciliation in Python.

## Consequences

- `agent-core` can be unit-tested and evaluated without booting Next.js or a WebSocket server.
- Tool permission checks cannot drift between web chat, SMS, voice, and MCP because all channels call the same `authorize()` implementation.
- CI can run unified `npm run typecheck` and `npm test` across all TypeScript packages while keeping Python dependencies isolated in `services/docs`.

