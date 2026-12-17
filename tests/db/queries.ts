/**
 * Data-validation queries. Each query returns the rows that break a business rule,
 * so an empty result means the data is correct.
 */
export const VALIDATION_QUERIES = {
  invoiceTotalMismatch: `
    SELECT i.invoice_id, i.total_amount, ROUND(SUM(l.line_amount), 2) AS sum_of_lines
    FROM invoices i
    JOIN invoice_lines l ON l.invoice_id = i.invoice_id
    WHERE i.status <> 'CANCELLED'
    GROUP BY i.invoice_id
    HAVING ABS(i.total_amount - SUM(l.line_amount)) > 0.005`,

  lineAmountMismatch: `
    SELECT line_id, quantity_kwh, unit_price, line_amount
    FROM invoice_lines
    WHERE ABS(ROUND(quantity_kwh * unit_price, 2) - line_amount) > 0.005`,

  orphanInvoiceLines: `
    SELECT l.line_id
    FROM invoice_lines l
    LEFT JOIN invoices i ON i.invoice_id = l.invoice_id
    WHERE i.invoice_id IS NULL`,

  overpaidInvoices: `
    SELECT i.invoice_id, i.total_amount, SUM(p.amount) AS paid
    FROM invoices i
    JOIN payments p ON p.invoice_id = i.invoice_id
    GROUP BY i.invoice_id
    HAVING SUM(p.amount) > i.total_amount`,

  paidStatusWithoutFullPayment: `
    SELECT i.invoice_id
    FROM invoices i
    LEFT JOIN payments p ON p.invoice_id = i.invoice_id
    WHERE i.status = 'PAID'
    GROUP BY i.invoice_id
    HAVING COALESCE(SUM(p.amount), 0) < i.total_amount`,

  invoicesForInactiveCustomers: `
    SELECT i.invoice_id, c.customer_id
    FROM invoices i
    JOIN customers c ON c.customer_id = i.customer_id
    WHERE c.active = 0 AND i.status = 'OPEN'`,
} as const;

/** Outstanding balance per customer, used by a report test. */
export const OUTSTANDING_BALANCE = `
  SELECT c.customer_id, c.name,
         ROUND(SUM(i.total_amount) - COALESCE(SUM(p.paid), 0), 2) AS outstanding
  FROM customers c
  JOIN invoices i ON i.customer_id = c.customer_id AND i.status = 'OPEN'
  LEFT JOIN (SELECT invoice_id, SUM(amount) AS paid FROM payments GROUP BY invoice_id) p
         ON p.invoice_id = i.invoice_id
  GROUP BY c.customer_id
  ORDER BY c.customer_id`;
