# RPD Docs web preview

U0/U1 implementation candidate only. React + strict TypeScript, Next.js App Router and CSS design tokens; no Angular. Plain CSS selected to minimize initial dependencies; no backend changes or live API calls. All examples synthetic. All other pages are explicitly labeled route placeholders for U2, not completed pages. No dashboard, authentication, uploads or payments.

From apps/web with Node 24 LTS:
```sh
npm install
npm run check:tokens
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run dev
```
Open http://localhost:3000. Generate and commit the actual npm lockfile after successful dependency resolution, then use npm ci. Node 24 and its npm 11 are required for this preview; npm 10 failed during peer-tree resolution. Native Node test runner avoids an unnecessary Vitest/Vite dependency graph. Package ranges need registry/install verification. No manually fabricated lockfile. Do not deploy publicly; robots noindex, preview only. Configure canonical host, security and approved claims at release. See ../../docs/ui/implementation-plan.md. Checklist stays pending until actual tests, screenshots and design review pass.

