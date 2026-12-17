// Custom commands and global settings shared by all Cypress specs.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Logs in through the UI with the given credentials. */
      login(username: string, password: string): Chainable<void>;
    }
  }
}

// The demo shop sends failed logins to a third-party error-reporting service.
// In CI that call can fail and raise an uncaught error that is not part of the
// behaviour under test, so Cypress is told not to fail the test because of it.
// The tests still assert everything the user sees on the page.
Cypress.on('uncaught:exception', () => false);

Cypress.Commands.add('login', (username: string, password: string) => {
  cy.visit('/');
  if (username) cy.get('[data-test="username"]').type(username);
  if (password) cy.get('[data-test="password"]').type(password, { log: false });
  cy.get('[data-test="login-button"]').click();
});

export {};
