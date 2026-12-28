import { test, expect } from './fixtures.js';
import { env } from '../config/env.js';
const fullName = 'Bob Smith';
const firstName = 'Bob';
const lastName = 'Smith';

test(
  'profile shows the customer details',
  { tag: '@regression' },
  async ({ loggedInPage, profilePage, navbar }) => {
    await loggedInPage.goto('/account/profile');
    await expect(loggedInPage).toHaveURL(/\/account/);

    await expect(navbar.userMenu).toHaveText(fullName);
    await navbar.goToProfile();

    await expect(profilePage.firstName).toHaveValue(firstName);
    await expect(profilePage.lastName).toHaveValue(lastName);
    await expect(profilePage.email).toHaveValue(env.userEmail);
  },
);
