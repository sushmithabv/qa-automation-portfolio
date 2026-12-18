// Drives the Playwright MCP server the same way an AI agent (Claude Code) does:
// start the server over stdio, call its browser tools, read the accessibility
// snapshot, pick elements by their snapshot refs and check the result.
// No LLM is involved, so it runs in CI and proves the MCP setup works.
//
//   npm run test:mcp
//   MCP_TARGET_URL=http://localhost:4173 npm run test:mcp   (another copy of the shop)
//   CHROME_PATH=/usr/bin/google-chrome npm run test:mcp     (use an installed Chrome)

import { mkdir, writeFile } from 'node:fs/promises';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const TARGET_URL = process.env.MCP_TARGET_URL ?? 'https://www.saucedemo.com';
const OUT_DIR = 'mcp-output';
const REQUIRED_TOOLS = ['browser_navigate', 'browser_snapshot', 'browser_type', 'browser_click', 'browser_close'];

const serverArgs = ['@playwright/mcp', '--headless', '--isolated'];
if (process.env.CHROME_PATH) serverArgs.push('--executable-path', process.env.CHROME_PATH);
else serverArgs.push('--browser', 'chromium');

const client = new Client({ name: 'mcp-journey-check', version: '1.0.0' });
const steps = [];
let failed = false;

function check(name, ok, detail = '') {
  steps.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
  if (!ok) failed = true;
  return ok;
}

async function call(name, args = {}) {
  const result = await client.callTool({ name, arguments: args });
  const text = (result.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
  if (result.isError) throw new Error(`${name} failed: ${text.slice(0, 500)}`);
  return text;
}

// Snapshot lines look like:  - textbox "Username" [ref=e12]
function findRef(snapshot, role, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = snapshot.match(new RegExp(`${role} "${escaped}"[^\\n]*?\\[ref=([^\\]]+)\\]`));
  if (!match) throw new Error(`No ${role} "${name}" in the snapshot`);
  return match[1];
}

async function snapshot(label) {
  const text = await call('browser_snapshot');
  await writeFile(`${OUT_DIR}/${label}.snapshot.md`, text);
  return text;
}

try {
  await mkdir(OUT_DIR, { recursive: true });
  await client.connect(new StdioClientTransport({ command: 'npx', args: serverArgs }));

  // 1. The server exposes the tools an agent needs
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name);
  const missing = REQUIRED_TOOLS.filter((t) => !names.includes(t));
  check('MCP server lists the browser tools', missing.length === 0, missing.length ? `missing: ${missing}` : `${names.length} tools`);

  // 2. Locked-out user gets a clear error (negative path first, fresh page)
  await call('browser_navigate', { url: TARGET_URL });
  let snap = await snapshot('01-login');
  await call('browser_type', { element: 'Username field', target: findRef(snap, 'textbox', 'Username'), text: 'locked_out_user' });
  await call('browser_type', { element: 'Password field', target: findRef(snap, 'textbox', 'Password'), text: 'secret_sauce' });
  await call('browser_click', { element: 'Login button', target: findRef(snap, 'button', 'Login') });
  snap = await snapshot('02-locked-out');
  check('Locked-out user sees an error', /locked out/i.test(snap));

  // 3. Standard user logs in and sees the product list
  await call('browser_navigate', { url: TARGET_URL });
  snap = await snapshot('03-login');
  await call('browser_type', { element: 'Username field', target: findRef(snap, 'textbox', 'Username'), text: 'standard_user' });
  await call('browser_type', { element: 'Password field', target: findRef(snap, 'textbox', 'Password'), text: 'secret_sauce' });
  await call('browser_click', { element: 'Login button', target: findRef(snap, 'button', 'Login') });
  snap = await snapshot('04-inventory');
  check('Standard user reaches the product list', /Products/.test(snap) && /Sauce Labs Backpack/.test(snap));

  // 4. Add a product to the cart and open the cart
  await call('browser_click', { element: 'Add Backpack to cart', target: '[data-test="add-to-cart-sauce-labs-backpack"]' });
  snap = await snapshot('05-added');
  check('Backpack button switches to Remove', /button "Remove"/.test(snap));
  await call('browser_click', { element: 'Shopping cart link', target: '[data-test="shopping-cart-link"]' });
  snap = await snapshot('06-cart');
  check('Cart lists the Backpack', /Your Cart/.test(snap) && /Sauce Labs Backpack/.test(snap));
} catch (error) {
  check('Journey ran without errors', false, error.message);
} finally {
  try { await call('browser_close'); } catch { /* browser may already be closed */ }
  await client.close();
  await writeFile(`${OUT_DIR}/summary.json`, JSON.stringify({ target: TARGET_URL, steps }, null, 2));
}

console.log(failed ? '\nMCP journey check FAILED' : '\nMCP journey check passed');
process.exit(failed ? 1 : 0);
