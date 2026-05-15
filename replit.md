# NH Sealcoat

Full-platform rebuild of nhsealcoat.com — a driveway sealcoating company in New Hampshire. Includes a public marketing site with quote calculator and booking flow, plus a staff operations dashboard and a separate employee-facing crew portal.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/nhsealcoat run dev` — run the frontend (proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS v4 + shadcn/ui + wouter routing + Recharts
- API: Express 5 + Zod validation
- DB: PostgreSQL + Drizzle ORM
- API codegen: Orval (OpenAPI → React Query hooks + Zod schemas)
- Build: esbuild (CJS bundle for API)
- Font: Archivo (Google Fonts), Palette: Asphalt black + Safety yellow

## Where things live

- `artifacts/nhsealcoat/src/` — React frontend
  - `pages/` — Home, Services, ServiceDetail, About, Gallery, Contact, Quote, Book, CityPage
  - `pages/dashboard/` — DashboardLayout (auth), Overview, Leads, Quotes, Appointments, Jobs, Chat, Employees, TimeClock, AssignmentBoard, Equipment
  - `pages/portal/` — PortalLayout (auth + guard), PortalDashboard, PortalMyJobs, PortalMyHours
  - `components/Layout.tsx` — SiteHeader, SiteFooter, PageLayout
- `artifacts/api-server/src/routes/` — Express route files (leads, quotes, appointments, jobs, services, messages, dashboard, employees, time-entries, assignments, equipment)
- `lib/api-spec/` — OpenAPI YAML (source of truth for API contract)
- `lib/api-zod/src/generated/` — Zod schemas (generated, do not edit)
- `lib/api-client-react/src/generated/` — React Query hooks (generated, do not edit)
- `lib/db/src/schema/` — Drizzle table definitions

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → Zod schemas + React Query hooks used throughout
- Zod `.optional()` does NOT accept `null` — all format functions in route files explicitly convert `null` to `undefined`
- lib/api-zod/src/index.ts must export ONLY `./generated/api` (no api.schemas — not generated in zod mode)
- Dashboard auth: localStorage `staff_authed=true`, password `password123`
- Portal auth: employee selects name from list + enters 4-digit PIN (default 1234). Stored in localStorage as `portal_authed`, `portal_employee_id`, `portal_employee_name`
- Quote pricing: $0.18/sqft residential, $0.14/sqft commercial, $150 minimum, crack sealing $0.04/sqft, travel fees by city

## Product

- **Public site**: Home, Services (sealcoating/crack-sealing/line-striping), About, Gallery, Contact, city SEO pages (Manchester/Concord/Nashua)
- **Quote calculator**: 4-step flow — dimensions → instant estimate → contact info → confirmation
- **Booking flow**: 3-step flow — service selection → date/time picker → contact info
- **Staff dashboard** (`/dashboard`, password: password123):
  - Overview with stats + charts
  - Leads CRM, Quotes manager, Appointments calendar, Jobs tracker, Chat inbox
  - Employees page — add/edit crew members, set PINs, hourly rates, skills
  - Assignment Board — assign crew to jobs with role (lead/member), remove assignments
  - Time Clock — live view of clocked-in employees, clock-out with break time, entry log
  - Equipment tracker — inventory with status (available/in_use/maintenance)
- **Crew Portal** (`/portal`, employee name + PIN):
  - Dashboard with clock in/out, today's jobs, upcoming jobs
  - My Jobs — all assigned jobs with ability to advance status (start/complete)
  - My Hours — time entry history + weekly summary with overtime calculation

## User preferences

- Theme: Archivo font, asphalt black primary, safety yellow secondary (CSS vars already set in index.css)
- Company: Ameriseal (Est. 1988), team: Thomas (Owner), Andrew (Sales & Ops Manager), Bill (Foreman)

## Gotchas

- `pnpm --filter @workspace/db run push` must be run after any schema changes
- API server must be rebuilt after route changes (esbuild bundle)
- Google Fonts `@import url(...)` must be the FIRST line in index.css (Tailwind v4 postcss requirement)
- Recharts is installed in `artifacts/nhsealcoat` package — do not remove
- Orval codegen with `clean: true` will wipe generated files — always run codegen before typecheck:libs

## Pointers

- See `lib/api-spec/` for OpenAPI spec
- See `.local/skills/pnpm-workspace/references/` for workspace patterns
