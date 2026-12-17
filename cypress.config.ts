import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    retries: { runMode: 1, openMode: 0 },
  },
});
