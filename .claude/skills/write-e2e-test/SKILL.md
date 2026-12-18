---
name: write-e2e-test
description: Turn an explored journey or a requirement into a Playwright TypeScript end-to-end test that follows this project's page-object, selector and assertion rules. Use when asked to automate a flow or add test coverage.
---

# Write an end-to-end test

Input: a journey, acceptance criteria, or a notes file in `docs/exploration/`.

1. Read `CLAUDE.md`, the page objects in `tests/pages/` and the fixtures in `tests/fixtures/test-fixtures.ts`.
2. Confirm the real selectors with the Playwright MCP tools (`browser_snapshot` on the page) instead of guessing them.
3. Add missing locators and actions to the matching page object, not to the test.
4. Write the test in `tests/e2e/<area>.spec.ts`: one behaviour per test, a clear title, data from `tests/data/`, web-first assertions.
5. Run `npx playwright test --project=chromium <file>`. On failure, read the error and trace, fix the cause (never add fixed waits), run again.
6. Run the file on firefox and webkit too.
7. Ask the `test-reviewer` subagent to review the change, apply its fixes, and run the tests once more.

Report: the tests added, what they cover, the review findings and the final test result.
