import { test, expect } from './fixtures.js';
const fullName = 'Bob Smith';

// eslint-disable-next-line playwright/no-skipped-test
test.skip(!!process.env.CI, 'Login page is behind bot verification on CI runners');

test(
  'Log in with the test customer and land on the account page',
  { tag: '@smoke' },
  async ({ page, loginPage, navbar }) => {
    await loginPage.open();
    await loginPage.login();
    await expect(page).toHaveURL(/\/account$/);
    await expect(navbar.userMenu).toHaveText(fullName);
  },
);
