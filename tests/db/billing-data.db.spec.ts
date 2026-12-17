import { test, expect } from '@playwright/test';
import { type DatabaseSync } from 'node:sqlite';
import { createBillingDb, rows } from './database';
import { OUTSTANDING_BALANCE, VALIDATION_QUERIES } from './queries';

/**
 * Database tests on a small billing data model (sql/schema.sql, sql/seed.sql).
 * Each test gets a fresh in-memory SQLite database, so tests never affect each other.
 */
let db: DatabaseSync;

test.beforeEach(() => {
  db = createBillingDb();
});

test.afterEach(() => {
  db.close();
});

test.describe('Billing data validation', () => {
  // Data-driven: every business rule is checked against the clean seed data
  for (const [rule, sql] of Object.entries(VALIDATION_QUERIES)) {
    test(`clean data passes rule: ${rule}`, () => {
      expect(rows(db, sql)).toEqual([]);
    });
  }

  test('outstanding balance per customer is calculated correctly @smoke', () => {
    const report = rows<{ customer_id: number; name: string; outstanding: number }>(db, OUTSTANDING_BALANCE);

    expect(report).toEqual([
      { customer_id: 1, name: 'Anna Schmidt', outstanding: 91 },
      { customer_id: 3, name: 'Lea Fischer', outstanding: 220 },
    ]);
  });
});

test.describe('Validation queries catch bad data', () => {
  // Negative tests: insert a defect on purpose and prove the matching query finds it
  test('invoice total that does not match its lines is reported', () => {
    db.exec(`UPDATE invoices SET total_amount = 95.00 WHERE invoice_id = 102`);

    const problems = rows<{ invoice_id: number }>(db, VALIDATION_QUERIES.invoiceTotalMismatch);
    expect(problems.map((p) => p.invoice_id)).toEqual([102]);
  });

  test('line amount that does not equal quantity x unit price is reported', () => {
    db.exec(`UPDATE invoice_lines SET line_amount = 70.00 WHERE line_id = 3`);

    const problems = rows<{ line_id: number }>(db, VALIDATION_QUERIES.lineAmountMismatch);
    expect(problems.map((p) => p.line_id)).toEqual([3]);
  });

  test('invoice marked PAID without full payment is reported', () => {
    db.exec(`UPDATE invoices SET status = 'PAID' WHERE invoice_id = 104`);

    const problems = rows<{ invoice_id: number }>(db, VALIDATION_QUERIES.paidStatusWithoutFullPayment);
    expect(problems.map((p) => p.invoice_id)).toEqual([104]);
  });

  test('overpayment is reported', () => {
    db.exec(`INSERT INTO payments (payment_id, invoice_id, amount, paid_on) VALUES (4, 103, 10.00, '2026-12-12')`);

    const problems = rows<{ invoice_id: number }>(db, VALIDATION_QUERIES.overpaidInvoices);
    expect(problems.map((p) => p.invoice_id)).toEqual([103]);
  });
});

test.describe('Database constraints', () => {
  test('duplicate customer email is rejected', () => {
    expect(() =>
      db.exec(`INSERT INTO customers (customer_id, name, email, tariff) VALUES (5, 'Copy', 'anna.schmidt@example.com', 'BASIC')`),
    ).toThrow(/UNIQUE constraint failed/);
  });

  test('invoice for a customer that does not exist is rejected', () => {
    expect(() =>
      db.exec(`INSERT INTO invoices (invoice_id, customer_id, period, total_amount, status) VALUES (106, 99, '2026-12', 10, 'OPEN')`),
    ).toThrow(/FOREIGN KEY constraint failed/);
  });

  // Data-driven: invalid values that the CHECK constraints must block
  const invalidInvoices = [
    { title: 'negative total', values: `(107, 1, '2026-12', -5, 'OPEN')` },
    { title: 'unknown status', values: `(108, 1, '2026-12', 10, 'DRAFT')` },
  ];
  for (const { title, values } of invalidInvoices) {
    test(`invoice with ${title} is rejected`, () => {
      expect(() =>
        db.exec(`INSERT INTO invoices (invoice_id, customer_id, period, total_amount, status) VALUES ${values}`),
      ).toThrow(/CHECK constraint failed/);
    });
  }
});
