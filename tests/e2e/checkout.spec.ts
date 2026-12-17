import { test, expect } from '../fixtures/test-fixtures';
import { missingFieldCases, PRODUCTS, validCustomer } from '../data/checkout';

test.describe('Checkout', () => {
  test('customer can buy two products and totals add up @smoke', async ({ page, loggedInInventory, cartPage, checkoutPage }) => {
    const backpackPrice = await loggedInInventory.priceOf(PRODUCTS.backpack);
    const tShirtPrice = await loggedInInventory.priceOf(PRODUCTS.boltTShirt);

    await loggedInInventory.addToCart(PRODUCTS.backpack);
    await loggedInInventory.addToCart(PRODUCTS.boltTShirt);
    await loggedInInventory.openCart();

    await expect(cartPage.itemNames).toHaveText([PRODUCTS.backpack, PRODUCTS.boltTShirt]);
    await cartPage.checkout();
    await checkoutPage.fillCustomer(validCustomer);

    // The order summary must match the product prices: item total + tax = total
    const { subtotal, tax, total } = await checkoutPage.amounts();
    expect(subtotal).toBeCloseTo(backpackPrice + tShirtPrice, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  // Data-driven: one test per required field
  for (const { title, customer, error } of missingFieldCases) {
    test(`checkout form shows an error: ${title}`, async ({ loggedInInventory, cartPage, checkoutPage }) => {
      await loggedInInventory.addToCart(PRODUCTS.backpack);
      await loggedInInventory.openCart();
      await cartPage.checkout();

      await checkoutPage.fillCustomer(customer);

      await expect(checkoutPage.error).toHaveText(error);
    });
  }
});
