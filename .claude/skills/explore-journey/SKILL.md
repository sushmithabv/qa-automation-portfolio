---
name: explore-journey
description: Explore one user journey of the app under test with the Playwright MCP browser tools and write exploratory test notes and draft bug reports. Use when asked to explore, smoke-check or find bugs in a flow.
---

# Explore a user journey

Input: the journey to explore (for example "checkout with two products"), and optionally a user from `tests/data/users.ts`.

1. Open the app with `browser_navigate` (base URL from `playwright.config.ts`).
2. After every action, take a `browser_snapshot` and act on element refs from the latest snapshot only.
3. Walk the happy path first, then try edge cases and failure paths: empty and invalid inputs, back navigation, page reload, each demo user (`problem_user`, `error_user`, `performance_glitch_user`, `locked_out_user`).
4. Check `browser_console_messages` and `browser_network_requests` for errors at each step.
5. Write `docs/exploration/<journey>.md` with:
   - **Charter**, users used, date.
   - **Steps and observations**, in order.
   - **Test ideas** worth automating, marked High / Medium / Low by risk.
   - **Draft bug reports**: title, steps to reproduce, expected, actual, user, browser, snapshot or screenshot file.
6. Reproduce every suspected bug a second time before you report it. Mark anything you could not reproduce as "not confirmed".

Do not change application data beyond what the journey needs. A human checks every draft bug report before it is filed.
