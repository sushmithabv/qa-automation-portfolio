-- Simplified utility-billing data model used for database tests.
-- Mirrors the kind of data validated in billing projects: customers, invoices, invoice lines, payments.

CREATE TABLE customers (
  customer_id   INTEGER PRIMARY KEY,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  tariff        TEXT    NOT NULL CHECK (tariff IN ('BASIC', 'GREEN', 'BUSINESS')),
  active        INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE invoices (
  invoice_id    INTEGER PRIMARY KEY,
  customer_id   INTEGER NOT NULL REFERENCES customers (customer_id),
  period        TEXT    NOT NULL,              -- billing month, YYYY-MM
  total_amount  NUMERIC NOT NULL CHECK (total_amount >= 0),
  status        TEXT    NOT NULL CHECK (status IN ('OPEN', 'PAID', 'CANCELLED'))
);

CREATE TABLE invoice_lines (
  line_id       INTEGER PRIMARY KEY,
  invoice_id    INTEGER NOT NULL REFERENCES invoices (invoice_id),
  description   TEXT    NOT NULL,
  quantity_kwh  NUMERIC NOT NULL CHECK (quantity_kwh >= 0),
  unit_price    NUMERIC NOT NULL CHECK (unit_price >= 0),
  line_amount   NUMERIC NOT NULL
);

CREATE TABLE payments (
  payment_id    INTEGER PRIMARY KEY,
  invoice_id    INTEGER NOT NULL REFERENCES invoices (invoice_id),
  amount        NUMERIC NOT NULL CHECK (amount > 0),
  paid_on       TEXT    NOT NULL
);
