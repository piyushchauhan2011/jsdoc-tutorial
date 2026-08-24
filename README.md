# Hotel API

A JavaScript-first Express + Knex + PostgreSQL backend that gets TypeScript-grade
IntelliSense and type checking via JSDoc, `.d.ts` files, and `tsc --checkJs` — without
writing any TypeScript application code. See [SPEC.md](./SPEC.md) for the full rationale.

## Stack

- Node.js (ESM) + Express 5
- Knex + PostgreSQL
- JSDoc + hand-written `.d.ts` files for types, checked with `tsc --noEmit`
- ESLint (flat config) + Prettier
- Docker Compose for local Postgres
- TypeDoc-generated HTML documentation

## Getting started

```bash
pnpm install
cp .env.example .env

# start Postgres
docker compose up -d postgres

# run migrations and seed data
pnpm migrate
pnpm seed

# start the API with file watching
pnpm dev
```

The API listens on `http://localhost:3000` by default. Try:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/hotels
```

## Scripts

| Script                         | Purpose                                          |
| ------------------------------ | ------------------------------------------------ |
| `pnpm dev`                     | Run the server with `node --watch`               |
| `pnpm start`                   | Run the server                                   |
| `pnpm lint` / `lint:fix`       | Lint (and fix) with ESLint                       |
| `pnpm format` / `format:check` | Format (or check formatting) with Prettier       |
| `pnpm typecheck`               | Type-check `.js` files via `tsc --noEmit`        |
| `pnpm test`                    | Run tests with the built-in Node test runner     |
| `pnpm migrate`                 | Run Knex migrations                              |
| `pnpm migrate:rollback`        | Roll back the last migration batch               |
| `pnpm seed`                    | Run Knex seeds                                   |
| `pnpm run docs`                | Generate HTML API docs with TypeDoc into `docs/` |

## Project structure

```text
src/
├── app.js                 # Express app wiring
├── server.js               # HTTP server entrypoint
├── config/env.js           # Environment configuration
├── db/knex.js               # Knex instance
├── db/migrations/          # Schema migrations
├── db/seeds/                # Seed data
├── repositories/           # Data access (Knex queries)
├── services/                # Business logic
├── controllers/            # Express request handlers
├── routes/                  # Express routers
└── middleware/              # Express middleware

types/                      # Hand-written .d.ts type declarations
```

## Type checking without TypeScript

Application code stays plain JavaScript. Types come from JSDoc comments and
`types/*.d.ts` declaration files, and are checked with:

```bash
pnpm typecheck
```

VS Code picks up the same `tsconfig.json` automatically, so you get IntelliSense,
autocomplete, and inline type errors as you type.

## Documentation

API documentation is generated from JSDoc comments in `src/` using
[TypeDoc](https://typedoc.org/), configured in `typedoc.json`:

```bash
pnpm run docs
```

(Use `pnpm run docs`, not `pnpm docs` — the latter is pnpm's own built-in
"open a package's docs" command and won't run the local script.)

This writes a static documentation site to `docs/`. Open `docs/index.html` in a browser
to view it.

TypeDoc uses the real TypeScript compiler to read JSDoc comments — the same engine that
powers `pnpm typecheck` — so it fully understands `import('module').Type`, generics, and
indexed-access types instead of choking on them like the older `jsdoc` CLI does.

**Why `typescript` is pinned to `6.0.x` instead of the newest `7.x`:** TypeDoc's compiler
integration doesn't yet support TypeScript 7 (the new native/Go-based compiler changed
some of the API surface TypeDoc relies on, e.g. `ts.SyntaxKind`) — it crashes outright
against 7.x. `6.0.x` is the newest release TypeDoc supports, and has every JSDoc
type-checking feature this project uses, so `pnpm typecheck` behaves identically.
