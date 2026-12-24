import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { Navbar } from '../components/Navbar.js';
import { ProfilePage } from '../pages/ProfilePage.js';
import { env } from '../config/env.js';

const fullName = 'Bob Smith';
const firstName = 'Bob';
const lastName = 'Smith';

test.skip(!!process.env.CI, 'Login page is behind bot verification on CI runners');
test(
  'Log in with the test customer and land on the account page',
  { tag: '@smoke' },
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    const navbar = new Navbar(page);

    await loginPage.open();
    await loginPage.login();
    await expect(page).toHaveURL(/\/account$/);
    await expect(navbar.userMenu).toHaveText(fullName);
  },
);

test(
  'Log in with the test customer and check profile details',
  { tag: '@regression' },
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    const profilePage = new ProfilePage(page);
    const navbar = new Navbar(page);

    await loginPage.open();
    await loginPage.login();
    await expect(page).toHaveURL(/\/account$/);

    await expect(navbar.userMenu).toHaveText(fullName);
    await navbar.goToProfile();

    await expect(profilePage.firstName).toHaveValue(firstName);
    await expect(profilePage.lastName).toHaveValue(lastName);
    await expect(profilePage.email).toHaveValue(env.userEmail);
  },
);
