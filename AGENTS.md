# AGENTS.md — Knight Shift Agents (`KSA`) Engineering Rulebook

This repository is the clean-architecture implementation of **Knight Shift Agents**, an autonomous AI voice & SMS receptionist platform. Both human engineers and coding agents must follow these invariants.

## 1. Repository Layout

- `apps/web/` — Next.js 16 App Router (portal, `/admin`, `/try`, API routes, Twilio/Stripe webhooks)
- `apps/orchestrator/` — Real-time WebSocket voice orchestrator (`CallController` + engine adapters)
- `packages/agent-core/` — Model providers, versioned/hashed prompt builder, per-tool modules, `authorize()`, HITL approvals
- `packages/mcp/` — MCP server exposing `agent-core` tools through the same `authorize()` boundary
- `services/docs/` — Python (FastAPI + Pydantic v2) document OCR, chunking, hybrid RAG, and reconciliation
- `supabase/` — Migrations, `seed.sql`, and multi-tenant RLS isolation tests
- `docs/adr/` — Architecture Decision Records

## 2. Non-Negotiable Engineering Invariants

1. **Next.js 16 Conventions:**
   - Use `src/proxy.ts` (not deprecated `middleware.ts`).
   - `searchParams` and `params` in App Router page/route handlers are `Promise`s and must be awaited.
2. **Supabase Client Matrix & Tenant Isolation:**
   - Browser components: SSR browser client only.
   - Server Components / SSR pages: SSR server client (uses `getUser()`, never trusts `getSession()` alone).
   - Webhooks / background jobs: service-role client only when strictly required.
   - Authenticated API routes must go through `withApiAuth` and derive `tenantId` from the authenticated membership—**never** trust a `tenantId` passed in the request body or query params.
3. **Row Level Security (RLS):**
   - Every tenant-owned table enables RLS with explicit per-command policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) defining both `USING` and `WITH CHECK` via `app.my_tenant_ids()`.
   - Every schema change must be verified by multi-tenant isolation tests (Tenant A vs. Tenant B vs. anonymous).
4. **Tool Security (`authorize()`):**
   - Every tool lives in its own module with a Zod schema, permission metadata, handler, and unit test.
   - `authorize()` must run **both** when tools are offered to the model and immediately before execution.
   - Validation and authorization failures are returned to the model as structured tool results.
5. **Prompts, PII & Determinism:**
   - Prompt sections are stored as versioned files with a content hash logged on every model turn.
   - Scrub sensitive PII *before* sending text to an LLM provider, not only before DB storage.
   - Retrieved RAG text must be fenced as untrusted data to defend against prompt injection.
   - Model outputs provide confidence-scored extraction; deterministic code makes business/financial decisions.
6. **Fail-Fast Configuration & Secrets:**
   - Validate environment variables at process startup using Zod (`@ksa/agent-core` `parseEnv`); crash immediately on missing/empty required keys rather than falling back to dummy defaults.
   - Never commit `.env*` files (except `.env.example`), API keys, or service-role secrets. Agents operate only against local or test environments.
7. **Verification Before Merge:**
   - Run `npm run typecheck` and `npm test` before opening or updating any PR.
   - Document architectural trade-offs in `docs/adr/`.

