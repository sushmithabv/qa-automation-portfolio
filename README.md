# QA Automation Portfolio – Playwright, Cypress & API Testing

[![Tests](https://github.com/sushmithabv/qa-automation-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/sushmithabv/qa-automation-portfolio/actions/workflows/tests.yml)

A compact test automation project that shows how I structure UI and API test suites and run them in CI.
It tests two public demo systems, so anyone can clone and run it:

- **Swag Labs** (https://www.saucedemo.com) – a demo web shop for UI end-to-end tests
- **JSONPlaceholder** (https://jsonplaceholder.typicode.com) – a public fake REST API for API tests

> This is a personal portfolio project. My professional test automation work was for client systems and is confidential, so this repository uses public demo applications instead.

## What this project shows

| Area | How it is done here |
|---|---|
| UI end-to-end tests | Playwright + TypeScript, run on Chromium, Firefox and WebKit |
| Page Object Model | One class per page in `tests/pages/`, tests contain no raw selectors |
| Fixtures | Custom Playwright fixtures in `tests/fixtures/` give each test ready page objects and a logged-in session |
| Data-driven tests | Negative login and checkout-validation cases come from data tables in `tests/data/` |
| API tests | REST checks with Playwright's request context: status codes, headers, response contract, filters, create/update/delete, 404 handling |
| Second framework | A small Cypress suite (`cypress/`) covering the same smoke flows, with a custom `cy.login` command |
| CI/CD | GitHub Actions runs type checks, all Playwright projects and the Cypress suite on every push and pull request, and keeps the HTML report as an artifact |
| Stable tests | `data-test` attributes as selectors, web-first assertions (no fixed waits), traces and screenshots on failure, one retry only on CI |

## Project structure

```
.github/workflows/tests.yml   CI pipeline (Playwright + Cypress jobs)
docs/TEST_PLAN.md             Test strategy, scope and test case list
tests/
  pages/                      Page objects: Login, Inventory, Cart, Checkout
  fixtures/test-fixtures.ts   Custom fixtures (page objects, logged-in user)
  data/                       Test data for data-driven tests
  e2e/                        UI tests: login, product list, checkout
  api/                        REST API tests
cypress/
  e2e/shop-smoke.cy.ts        Cypress smoke tests
  support/e2e.ts              Custom cy.login command
playwright.config.ts          Projects: api, chromium, firefox, webkit
cypress.config.ts
```

## Run it locally

Requirements: Node.js 20 or newer.

```bash
npm ci
npx playwright install        # downloads the test browsers once

npm test                      # all Playwright tests (API + 3 browsers)
npm run test:api              # API tests only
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
- **API:** read one post, filter by user (data-driven), create, update, delete, not-found handling

The full list with priorities is in [docs/TEST_PLAN.md](docs/TEST_PLAN.md).

## About AI-assisted work

I use AI assistants such as Claude Code and GitHub Copilot to speed up drafting and reviewing test code. Every test in this repository was reviewed and is something I can explain and maintain myself.

## Author

**Sushmitha Bandi Veerareddy** – QA Automation Engineer, Jena, Germany
[LinkedIn](https://www.linkedin.com/in/sushmitha-bandi-veerareddy)
