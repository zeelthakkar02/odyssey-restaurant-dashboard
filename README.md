# Bistro Operations Dashboard — Odyssey Fullstack Assignment

This is a polished, type-safe fullstack restaurant operations dashboard built using the exact architecture and tech stack specified by Odyssey.

---

## 🛠️ Stack & Architecture

The project is structured as a **pnpm workspace** managed by **Turborepo** with five core modules:

- `apps/dashboard`: Expo React Native app configured for Web.
- `services/backend`: Hono API framework deployed on Cloudflare Workers.
- `packages/shared`: Design system tokens (slate + premium amber palette) and reusable React Native UI primitives.
- `packages/api-client`: Automated API client generated from Hono OpenAPI docs.
- `packages/types`: Shared base type definitions.

### Type-Safe Pipeline
```text
Drizzle Schema ──(drizzle-zod)──> Hono Zod OpenAPI ──(openapi.ts)──> openapi.json ──(Orval)──> React Query Hooks
```

1. **Schema Truth**: All database models begin in Drizzle schemas (`services/backend/src/db/schema.ts`).
2. **OpenAPI Definitions**: Hono Zod OpenAPI router automatically derives request/response specifications from the database models.
3. **Emitter Script**: A custom script (`services/backend/src/openapi.ts`) compiles and exports the schema to a local file (`packages/api-client/openapi.json`).
4. **Client Generation**: Orval consumes the local OpenAPI file offline, producing type-safe TypeScript models and React Query hooks (`packages/api-client/src/generated/*`) using a custom fetch mutator client.
5. **UI Bindings**: The dashboard imports hooks from `api-client` and tokens/components from `shared`, maintaining strict isolation between presentational views and business logic.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: >= v18.0.0
- **pnpm**: >= v9.0.0 (uses `pnpm` workspaces)
- **PostgreSQL**: A local Postgres instance or a remote cloud Postgres URI (e.g., Neon).

### 2. Installation
Install workspace dependencies:
```bash
pnpm install
```

### 3. Database Setup & Configurations
Copy the environment variables templates and configure your connection strings:
```bash
# Copy env for CLI scripts (db:push, db:seed)
cp services/backend/.env.example services/backend/.env

# Copy env for wrangler dev (Cloudflare Worker environment)
cp services/backend/.env.example services/backend/.dev.vars
```
Inside both `.env` and `.dev.vars`, configure the `DATABASE_URL` to point to your PostgreSQL database. For example:
```ini
DATABASE_URL="postgres://postgres:postgres@localhost:5432/odyssey"
```

### 4. Run Migrations & Seeding
Push the database schema directly to PostgreSQL and populate with seed data:
```bash
# Push schema schemas
pnpm --filter backend db:push

# Populate sample Categories, Menu Items, Customers, and Orders
pnpm --filter backend db:seed
```

### 5. Running the Application
Start the Cloudflare Workers backend and the Expo Web dashboard concurrently:
```bash
# Start Hono API (running on http://localhost:8787)
pnpm dev:backend

# Start Expo Web (running on http://localhost:8081)
pnpm dev:dashboard
```

---

## 🧪 Local Scripts & Commands

All development tasks are exposed at the monorepo root:

- **Start Dashboard**: `pnpm dev:dashboard`
- **Start Backend**: `pnpm dev:backend`
- **Generate API Client**: `pnpm gen:contract` (automatically regenerates types and React Query hooks from Hono endpoints offline)
- **Lint Code**: `pnpm lint`
- **Typecheck**: `pnpm typecheck`
- **Run Tests**: `pnpm test` (executes Vitest backend endpoints mock tests and frontend design tokens validations)

---

## 💡 Key Architectural Decisions

1. **Custom Fetch Mutator for Orval**: Standard Orval configurations default to relative path fetching (`/menu-items`), which fails on cross-port calls between Expo Web (8081) and Hono (8787). We implemented a custom mutator (`packages/api-client/src/custom-instance.ts`) that intercepts calls, prepends `EXPO_PUBLIC_API_URL` dynamically, and formats server-side errors.
2. **Offline Contract Emitters**: We built an offline openapi emitter script so that developers can regenerate TypeScript APIs locally without having the dev server running, improving local DX.
3. **State-Based Page Routing**: Page routing inside the dashboard uses clean react state navigation. This is highly portable, web-safe, and avoids any navigation engine dependency errors.
4. **Composability Primitives**: Shared layout blocks like `Table`, `TableHeader`, `TableRow`, and `TableCell` are written using pure flexbox, ensuring layout consistency.

---

## ⚖️ Tradeoffs & Incomplete Areas

- **Native App Styles**: While all UI primitives are written in React Native (Text, View, Pressable) ensuring native-compatibility, the dashboard is styled specifically for desktop screen layouts (web). Minor style adjustment rules (e.g. collapsing sidebar to bottom-bar) would be needed for optimal phone displays.
- **Drizzle Transactions**: For order placement, we verify prices and item stock availability sequentially. In high-traffic systems, this should run inside a PostgreSQL transaction to prevent race conditions during concurrent stock writes.
- **Authentication**: User sessions are currently mocked; production deployment would require authenticating orders via JWT or cloudflare access headers.
