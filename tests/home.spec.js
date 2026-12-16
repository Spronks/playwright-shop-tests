import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { ProductPage } from '../pages/ProductPage.js';

test('home page', { tag: '@smoke' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const title = 'Practice Software Testing - Toolshop - v5.0';
  const totalCards = 8;

  await homePage.open();
  await expect(page).toHaveTitle(title);

  await expect(homePage.productCards.first()).toBeVisible();
  await expect(homePage.productCards).toHaveCount(totalCards);
});

test('click product card', { tag: '@regression' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const productPage = new ProductPage(page);
  const cardIndex = 1;

  await homePage.open();
  const name = await homePage.getProductName(cardIndex);

  await homePage.clickProduct(cardIndex);
  await expect(page).toHaveURL(/\/product\/[A-Z0-9]+$/);
  await expect(productPage.productName).toHaveText(name);
});
