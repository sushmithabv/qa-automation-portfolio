# QA Automation Portfolio – Playwright, Postman, SQL & Cypress

[![Tests](https://github.com/sushmithabv/qa-automation-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/sushmithabv/qa-automation-portfolio/actions/workflows/tests.yml)

A compact test automation project that shows how I structure UI, API and database test suites and run them in CI.
It tests public demo systems and a local database, so anyone can clone and run it:

- **Swag Labs** (https://www.saucedemo.com) – a demo web shop for UI end-to-end tests
- **JSONPlaceholder** (https://jsonplaceholder.typicode.com) – a public fake REST API for API tests
- **A billing database** (SQLite, created fresh for every test) – for SQL data-validation tests

> This is a personal portfolio project. My professional test automation work was for client systems and is confidential, so this repository uses public demo applications instead.

## What this project shows

| Area | How it is done here |
|---|---|
| UI end-to-end tests | Playwright + TypeScript, run on Chromium, Firefox and WebKit |
| Page Object Model | One class per page in `tests/pages/`, tests contain no raw selectors |
| Fixtures | Custom Playwright fixtures in `tests/fixtures/` give each test ready page objects and a logged-in session |
| Data-driven tests | Negative login and checkout-validation cases come from data tables in `tests/data/` |
| API tests | REST checks with Playwright's request context: status codes, headers, response contract, filters, create/update/delete, 404 handling |
| Postman / Newman | A Postman collection (`postman/`) with test scripts, request chaining and an environment file, run headless in CI with Newman and exported as JUnit results |
| Database / SQL testing | A small utility-billing data model (`sql/`) with SQL queries that check business rules: invoice totals match their lines, line amounts match quantity × price, no orphan records, no overpayments, PAID status only when fully paid. Negative tests insert bad data on purpose to prove each query catches it, and constraint tests check UNIQUE, FOREIGN KEY and CHECK rules |
| Second framework | A small Cypress suite (`cypress/`) covering the same smoke flows, with a custom `cy.login` command |
| CI/CD | GitHub Actions runs type checks, all Playwright projects (UI, API, database), the Postman collection, the Playwright MCP journey check and the Cypress suite on every push and pull request, and keeps the reports as artifacts |
| Stable tests | `data-test` attributes as selectors, web-first assertions (no fixed waits), traces and screenshots on failure, one retry only on CI |

## AI-assisted testing with Claude Code and Playwright MCP

The project is set up so an AI agent (Claude Code) can explore the app in a real browser and help write tests, while a human reviews everything it produces.

| Part | What it does |
|---|---|
| `.mcp.json` | Connects Claude Code to the Playwright MCP server, so the agent can open pages, read accessibility snapshots, click and type |
| `CLAUDE.md` | Project rules the agent must follow: page objects, `data-test` selectors, web-first assertions, no fixed waits |
| `.claude/skills/explore-journey` | Skill: explore a user journey with the browser tools, write exploratory notes and draft reproducible bug reports |
| `.claude/skills/write-e2e-test` | Skill: turn a journey into a Playwright test in the project's style, run it on three browsers, fix failures |
| `.claude/agents/test-reviewer.md` | Subagent that reviews agent-written tests for flakiness, weak assertions and invented steps |
| `.claude/settings.json` + `.claude/hooks/typecheck.mjs` | Hook that type-checks every edited TypeScript file and sends errors back to the agent |
| `mcp/mcp-journey.mjs` | Drives the MCP server from a script exactly like an agent does (no LLM needed) and checks login, locked-out user, add to cart and cart. Runs in CI as its own job |

Try it: open the project in Claude Code, approve the `playwright` MCP server, then run `/explore-journey checkout with two products`.

## Project structure

```
.github/workflows/tests.yml   CI pipeline (Playwright, Postman, MCP and Cypress jobs)
docs/TEST_PLAN.md             Test strategy, scope and test case list
postman/                      Postman collection + environment (run with Newman)
sql/                          Billing schema and seed data for database tests
tests/
  pages/                      Page objects: Login, Inventory, Cart, Checkout
  fixtures/test-fixtures.ts   Custom fixtures (page objects, logged-in user)
  data/                       Test data for data-driven tests
  e2e/                        UI tests: login, product list, checkout
  api/                        REST API tests
  db/                         SQL data-validation and constraint tests
cypress/
  e2e/shop-smoke.cy.ts        Cypress smoke tests
  support/e2e.ts              Custom cy.login command
playwright.config.ts          Projects: api, db, chromium, firefox, webkit
cypress.config.ts
mcp/mcp-journey.mjs           Scripted Playwright MCP journey check
.mcp.json, CLAUDE.md, .claude/ Claude Code setup: MCP server, rules, skills, subagent, hook
```

## Run it locally

Requirements: Node.js 22.13 or newer (the database tests use Node's built-in SQLite module).

```bash
npm ci
npx playwright install        # downloads the test browsers once

npm test                      # all Playwright tests (API, database, 3 browsers)
npm run test:api              # API tests only
npm run test:db               # database tests only (no browser needed)
npm run test:mcp              # Playwright MCP journey check
npm run test:postman          # Postman collection with Newman
npm run test:headed           # watch the UI tests in Chromium
npm run report                # open the HTML report

npm run cy:run                # Cypress smoke tests (headless)
npm run cy:open               # Cypress interactive runner
```

Base URLs can be changed with the `UI_BASE_URL` and `API_BASE_URL` environment variables, for example to point the same suite at a staging system.

## Test coverage at a glance

- **Login:** successful login plus 5 data-driven negative cases (locked-out user, wrong password, unknown user, empty fields)
- **Product list:** sorting by price and name, cart badge when adding and removing products
- **Checkout:** full purchase of two products, check that item total + tax = total, required-field validation for each form field
- **API (Playwright):** read one post, filter by user (data-driven), create, update, delete, not-found handling
- **API (Postman):** the same contract plus request chaining (post → its author) and response-time checks
- **Database:** 6 business-rule queries on clean data, 4 negative tests with injected defects, 4 constraint tests, an outstanding-balance report

The full list with priorities is in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## About AI-assisted work

I use AI assistants such as Claude Code and GitHub Copilot to speed up drafting and reviewing test code. Every test in this repository was reviewed and is something I can explain and maintain myself.

## Author

**Sushmitha Bandi Veerareddy** – QA Automation Engineer, Jena, Germany
[LinkedIn](https://www.linkedin.com/in/sushmitha-bandi-veerareddy)
