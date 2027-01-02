# learning-log

One small project a day to learn or practise a technology.

I am a PHP / Symfony backend developer. This repository is where I try the tools that show up in
the jobs I look at: other languages, cloud services, front-end frameworks, infrastructure. Each
folder is a small, working project with tests and a README that explains the choices and their
trade-offs.

The code is written with Claude Code as a pair programmer. That is how I work every day, and the
point here is learning: every project comes with notes that I study afterwards.

## Rules

- Each project runs with one command, and its tests pass.
- Cloud services are practised with local emulators (Azurite, LocalStack, kind): no account, no bill.
- Small commits, one topic each.

## Projects

| Date | Folder | Technology | What it does |
|---|---|---|---|
| 2026-12-15 | [001-docker-compose-quotes-api](001-docker-compose-quotes-api/) | Docker, Docker Compose | A quotes API and its Postgres: multi-stage image, health checks, graceful shutdown, tests in Compose |
| 2026-12-17 | [002-python-fastapi-search-api](002-python-fastapi-search-api/) | Python, FastAPI, PostgreSQL | A product search API: async SQLAlchemy, Postgres full-text search with ranking, tests on a real database |
| 2026-12-22 | [003-react-quote-tracker](003-react-quote-tracker/) | React, Vite, Vitest | A quote tracker UI: controlled form, live filter, custom data hook, component tests with Testing Library |
| 2026-12-23 | [004-typescript-zod-quote-input](004-typescript-zod-quote-input/) | TypeScript, Zod | A quote endpoint validated by one Zod schema: inferred types, discriminated union, field errors, HTTP tests |
| 2026-12-24 | [005-vue3-quote-tracker](005-vue3-quote-tracker/) | Vue 3, Vite, Vitest | The quote tracker of project 003 in Vue: composable, computed, v-model, component tests with Vue Test Utils |
| 2026-12-29 | [006-graphql-dataloader](006-graphql-dataloader/) | GraphQL, DataLoader, Vitest | A quotes schema that shows the N+1 problem with a query counter (9 queries), then batches it with DataLoader (3 queries) |
| 2026-12-30 | [007-azure-blob-sas](007-azure-blob-sas/) | Azure Blob Storage, Azurite, SAS | Private container for quote PDFs, short-lived read-only SAS links, tests on a local emulator (expiry, scope, permissions) |
| 2027-01-01 | [008-nextjs-quote-pages](008-nextjs-quote-pages/) | Next.js (App Router), TypeScript, Vitest | Server-rendered quote list and detail pages with URL filters, plus a validated JSON route handler, tested without a server |
| 2027-01-02 | [009-python-facturx-invoice](009-python-facturx-invoice/) | Python, Factur-X, lxml, pypdf, reportlab | An electronic invoice: a readable PDF with the same invoice as CII XML attached (BASIC profile), tested with a read-back round trip. Not certified PDF/A-3 |
