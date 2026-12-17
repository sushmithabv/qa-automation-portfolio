-- Clean, consistent test data. Every validation query in tests/db must return no problems for this data.

INSERT INTO customers (customer_id, name, email, tariff, active) VALUES
  (1, 'Anna Schmidt',   'anna.schmidt@example.com',   'BASIC',    1),
  (2, 'Jonas Weber',    'jonas.weber@example.com',    'GREEN',    1),
  (3, 'Lea Fischer',    'lea.fischer@example.com',    'BUSINESS', 1),
  (4, 'Tim Becker',     'tim.becker@example.com',     'BASIC',    0);

INSERT INTO invoices (invoice_id, customer_id, period, total_amount, status) VALUES
  (101, 1, '2026-10',  84.00, 'PAID'),
  (102, 1, '2026-11',  91.00, 'OPEN'),
  (103, 2, '2026-11',  66.00, 'PAID'),
  (104, 3, '2026-11', 420.00, 'OPEN'),
  (105, 4, '2026-09',   0.00, 'CANCELLED');

INSERT INTO invoice_lines (line_id, invoice_id, description, quantity_kwh, unit_price, line_amount) VALUES
  (1, 101, 'Energy usage', 200, 0.32,  64.00),
  (2, 101, 'Base fee',       1, 20.00, 20.00),
  (3, 102, 'Energy usage', 220, 0.32,  70.40),
  (4, 102, 'Base fee',       1, 20.60, 20.60),
  (5, 103, 'Energy usage', 150, 0.30,  45.00),
  (6, 103, 'Base fee',       1, 21.00, 21.00),
  (7, 104, 'Energy usage',1200, 0.30, 360.00),
  (8, 104, 'Base fee',       1, 60.00, 60.00);

INSERT INTO payments (payment_id, invoice_id, amount, paid_on) VALUES
  (1, 101, 84.00, '2026-11-05'),
  (2, 103, 66.00, '2026-12-04'),
  (3, 104, 200.00, '2026-12-10');
