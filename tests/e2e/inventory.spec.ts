import { test, expect } from '../fixtures/test-fixtures';
import { PRODUCTS } from '../data/checkout';

test.describe('Product list', () => {
  test('sorts products by price, low to high', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('lohi');

    const prices = await loggedInInventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorts products by price, high to low', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('hilo');

    const prices = await loggedInInventory.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('sorts products by name, Z to A', async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('za');

    const names = await loggedInInventory.names();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('cart badge follows adding and removing products @smoke', async ({ loggedInInventory }) => {
    await expect(loggedInInventory.cartBadge).toBeHidden();

    await loggedInInventory.addToCart(PRODUCTS.backpack);
    await loggedInInventory.addToCart(PRODUCTS.bikeLight);
    await expect(loggedInInventory.cartBadge).toHaveText('2');

    await loggedInInventory.removeFromCart(PRODUCTS.backpack);
    await expect(loggedInInventory.cartBadge).toHaveText('1');
  });
});
