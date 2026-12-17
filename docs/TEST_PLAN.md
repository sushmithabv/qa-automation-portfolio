# Test Plan – Swag Labs demo shop and Posts API

## 1. Goal

Show a maintainable automated regression suite for a small web shop and a REST API that gives a fast, reliable signal in CI.

## 2. Scope

**In scope**
- Login (positive and negative cases)
- Product list: sorting, adding and removing products from the cart
- Checkout: order flow, price calculation, form validation
- REST API: read, filter, create, update, delete, error handling (Playwright and Postman/Newman)
- Billing database: data-validation rules, constraints, a balance report

**Out of scope**
- Performance, security and accessibility testing
- Visual regression testing
- The intentionally broken demo users (`problem_user`, `error_user`, `performance_glitch_user`)

## 3. Approach

- **Test levels:** database tests check data rules directly with SQL; API tests check the service contract quickly; end-to-end tests cover the most important user journeys only. Detailed input variations are data-driven instead of copied tests.
- **Prioritisation:** tests tagged `@smoke` cover the critical path (login, cart, purchase, API read) and can be run alone with `npx playwright test --grep @smoke`.
- **Design:** Page Object Model, custom fixtures for setup, test data kept separate from test logic.
- **Stability:** `data-test` selectors, web-first assertions instead of fixed waits, each test independent of the others, one retry on CI with trace recording so failures can be analysed.
- **Browsers:** Chromium, Firefox and WebKit for the UI suite; Cypress on Chrome for the smoke flows.
- **CI:** every push and pull request runs type checks and all suites in GitHub Actions; the HTML report is stored as a build artifact.

## 4. Test cases

| ID | Area | Test case | Type | Priority |
|---|---|---|---|---|
| LOG-01 | Login | Standard user logs in and sees 6 products | Positive | High (smoke) |
| LOG-02 | Login | Locked-out user is rejected with a clear message | Negative | High |
| LOG-03 | Login | Wrong password is rejected | Negative | High |
| LOG-04 | Login | Unknown user is rejected | Negative | Medium |
| LOG-05 | Login | Empty username shows "Username is required" | Validation | Medium |
| LOG-06 | Login | Empty password shows "Password is required" | Validation | Medium |
| INV-01 | Products | Sort by price, low to high | Functional | Medium |
| INV-02 | Products | Sort by price, high to low | Functional | Medium |
| INV-03 | Products | Sort by name, Z to A | Functional | Low |
| INV-04 | Cart | Cart badge updates when adding and removing products | Functional | High (smoke) |
| CHK-01 | Checkout | Buy two products; item total = sum of prices; total = item total + tax; confirmation shown | End-to-end | High (smoke) |
| CHK-02 | Checkout | Missing first name shows an error | Validation | Medium |
| CHK-03 | Checkout | Missing last name shows an error | Validation | Medium |
| CHK-04 | Checkout | Missing postal code shows an error | Validation | Medium |
| API-01 | Posts API | GET one post: 200, JSON, expected fields | Contract | High (smoke) |
| API-02 | Posts API | GET posts filtered by user 1, 2, 3 returns only that user's posts | Functional | Medium |
| API-03 | Posts API | POST creates a post: 201, sent data returned with an id | Functional | High |
| API-04 | Posts API | PUT replaces a post: 200, updated data returned | Functional | Medium |
| API-05 | Posts API | DELETE a post: 200 | Functional | Medium |
| API-06 | Posts API | GET a post that does not exist: 404 | Negative | Medium |
| PM-01 | Postman | GET post: status, JSON, fields; saves author id | Contract | High |
| PM-02 | Postman | GET author using the saved id (request chaining), valid email | Functional | Medium |
| PM-03–07 | Postman | Filter, create, update, delete, not-found | Functional / Negative | Medium |
| DB-01–06 | Database | Clean data passes each business rule (totals, line amounts, orphans, overpayment, PAID status, inactive customers) | Data validation | High |
| DB-07 | Database | Outstanding balance per customer is correct | Report | High (smoke) |
| DB-08–11 | Database | Each validation query finds an injected defect | Negative | High |
| DB-12–15 | Database | UNIQUE, FOREIGN KEY and CHECK constraints reject invalid data | Constraint | Medium |
| CY-01–03 | Cypress | Login + add to cart, locked-out user, full checkout | Smoke | High |

## 5. Exit criteria

- All smoke tests pass on all browsers.
- No open failures without an analysed cause (trace or screenshot reviewed).
