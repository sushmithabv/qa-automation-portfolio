import { test, expect } from '../fixtures/test-fixtures';
import { invalidLogins, PASSWORD, USERS } from '../data/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and sees the product list @smoke', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  // Data-driven: one test per row in tests/data/users.ts
  for (const { title, username, password, error } of invalidLogins) {
    test(`login is rejected: ${title}`, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      await expect(loginPage.error).toContainText(error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }
});
