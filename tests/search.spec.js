import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';

test('Searching for a term returns matching cards', { tag: '@regression' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchTerm = 'Hammer';

  await homePage.open();
  await homePage.searchBar.fill(searchTerm);
  await homePage.searchBtn.click();

  await expect(homePage.productCards.first()).toBeVisible();
  await expect(homePage.productCards).toHaveCount(6);

  const texts = await homePage.productCards.allInnerTexts();
  expect(texts.every((t) => t.includes(searchTerm))).toEqual(true);
});
