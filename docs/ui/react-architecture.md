# React frontend architecture — UI-first

React + strict TypeScript mandatory; Angular superseded. Proposed implementation choices (not installed): Next.js App Router for public SEO/prerender and authenticated React routes in one workspace; Tailwind CSS with CSS-variable tokens, accessible primitives (Radix/shadcn-style), Lucide icons, TanStack Query for server cache, React Hook Form + Zod for forms, PDF.js for viewer, TanStack Table/Virtual and a chart library if needed, Vitest/React Testing Library and Playwright. Validate current supported versions, compatibility, licenses and lockfile at U0; no need for all dependencies initially. React hooks/reducers for local state, URL for shareable filters, avoid global business state. These supporting libraries and Next.js are recommended defaults, subject to implementation review; React itself is decided.

Proposed structure:
```text
apps/web/
  src/app/
    (marketing)/           # /, pricing, about, etc
    (auth)/                # login/signup/reset
    (workspace)/app/       # dashboard + feature routes
  src/features/
    marketing/sections/    # L01-L16
    documents/
    extraction/
    schemas/
    classification/
    workflows/
    reviews/
    finance/
    settings/
  src/components/ui/
  src/components/layout/
  src/lib/api/
  src/lib/auth/
  src/lib/query/
  src/lib/config/
  src/styles/
  src/demo/                # synthetic fixtures only
  public/
  tests/
packages/contracts/        # existing/versioned backend contracts
```
No Angular patterns or dependencies. One React codebase, route groups separate public and private layouts, lazy-load viewer/graphs and data-heavy modules. Shared tokens from docs/ui; static public content and SEO, client boundaries only where interaction needed. Keep demo adapter separate from live API adapter; never silently fall back to fixtures when live request fails. Demo cannot collect real credentials, files or payments. Production build excludes or isolates demo and requires auth for private routes.

Runtime: browser → React website/workspace → same-origin reverse proxy/BFF → Go API → existing Go orchestration, C++ native, Python AI, PostgreSQL, NATS, S3/local. Do not add a second business backend in Next.js. Go owns authorization/financial rules. OIDC code+PKCE, HttpOnly secure session cookies, CSRF, CSP, tenant scope and RBAC, no tokens in localStorage, no API keys in browser. Generate typed API clients after auditing actual OpenAPI; no imaginary endpoint success. Query keys include workspace/schema/version; clear cache and subscriptions on logout/switch. SSE reconnect with last event ID, authoritative refresh, cancellation/poll fallback, retry idempotency. Signed authorized artifacts or range streaming; virtualized PDF/table. Billing server ledger and quota, idempotent charge, webhook signing and SSRF protection. Docker staging with static cache rules, authenticated no-store, no exposed internal services. See integration gates and existing frontend architecture security details.
