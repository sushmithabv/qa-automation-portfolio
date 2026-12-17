// Cypress version of the main smoke checks, to show the same approach in a second framework.
const PASSWORD = 'secret_sauce'; // public demo password, shown on the shop's own login page

describe('Swag Labs smoke tests (Cypress)', () => {
  it('logs in and adds a product to the cart', () => {
    cy.login('standard_user', PASSWORD);

    cy.url().should('include', '/inventory.html');
    cy.get('[data-test="inventory-item"]').should('have.length', 6);

    cy.contains('[data-test="inventory-item"]', 'Sauce Labs Backpack').find('button').click();
    cy.get('[data-test="shopping-cart-badge"]').should('have.text', '1');
  });

  it('rejects a locked-out user with a clear message', () => {
    cy.login('locked_out_user', PASSWORD);

    cy.get('[data-test="error"]').should('contain.text', 'Sorry, this user has been locked out.');
    cy.url().should('not.include', '/inventory.html');
  });

  it('completes a checkout', () => {
    cy.login('standard_user', PASSWORD);
    cy.contains('[data-test="inventory-item"]', 'Sauce Labs Bike Light').find('button').click();
    cy.get('[data-test="shopping-cart-link"]').click();
    cy.get('[data-test="checkout"]').click();

    cy.get('[data-test="firstName"]').type('Anna');
    cy.get('[data-test="lastName"]').type('Schmidt');
    cy.get('[data-test="postalCode"]').type('07743');
    cy.get('[data-test="continue"]').click();
    cy.get('[data-test="finish"]').click();

    cy.get('[data-test="complete-header"]').should('have.text', 'Thank you for your order!');
  });
});
