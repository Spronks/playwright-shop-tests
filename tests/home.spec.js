import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js'

test('home page', async ({ page }) => {
  const homePage = new HomePage(page);
  await homePage.open();
  await expect(page).toHaveTitle('Practice Software Testing - Toolshop - v5.0');

  await expect(homePage.productCards.first()).toBeVisible();
  await expect(homePage.productCards).toHaveCount(9);
});

test('click product card', async ({ page }) => {
  await page.goto('/');

  const card = page.getByTestId(/^product-[A-Z0-9]+$/).nth(1);
  const name = (await card.getByTestId('product-name').innerText()).trim();

  await card.click();
  await expect(page).toHaveURL(/\/product\/[A-Z0-9]+$/);
  await expect(page.getByTestId('product-name')).toHaveText(name);
});
