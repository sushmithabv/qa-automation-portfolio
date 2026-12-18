# Working on this project with Claude Code

QA automation portfolio: Playwright + TypeScript UI, API and database tests, Postman/Newman, Cypress, GitHub Actions.
The Playwright MCP server (`.mcp.json`) lets Claude drive a real browser to explore the app under test.

## Rules for test code
- Page objects in `tests/pages/`; tests contain no raw selectors.
- Selectors: `getByTestId()` (the app uses `data-test`), then roles and labels. No CSS chains, no XPath.
- Web-first assertions only (`await expect(locator).toBeVisible()`); never `waitForTimeout`.
- Test data goes in `tests/data/`; use the fixtures in `tests/fixtures/test-fixtures.ts`.
- Each test is independent and runs on chromium, firefox and webkit.

## Agent workflow
1. `/explore-journey <journey>` – explore with the browser tools, note behaviour and bugs.
2. `/write-e2e-test <journey>` – turn the notes into a test that follows the rules above.
3. The `test-reviewer` subagent reviews new or changed tests before they are kept.
4. Run `npx playwright test --project=chromium <file>` and fix failures; a test is only done when it passes.

A human reviews every agent-written test and bug report before it is committed or filed.
Use only the demo users from `tests/data/users.ts`; never enter real personal data.
