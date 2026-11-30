# Knight Shift Agents (`KSA`)

Autonomous AI voice & SMS receptionist platform.

## Planned Monorepo Layout

```text
KSA/
├── apps/
│   ├── web/               # Next.js App Router web app, portal, and webhooks
│   └── orchestrator/      # Real-time WebSocket voice orchestrator
├── packages/
│   ├── agent-core/        # Model providers, prompt pipeline, tools, authorize(), HITL
│   └── mcp/               # MCP server exposing agent-core tools
├── services/
│   └── docs/              # Python (FastAPI) document ingestion, OCR, and hybrid search
└── supabase/              # Database migrations, seed data, and RLS tests
```
