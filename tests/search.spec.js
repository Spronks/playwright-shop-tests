import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';

test('Searching for a term returns matching cards', { tag: '@regression' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchTerm = 'Hammer';

  await homePage.open();

  // Firefox issue
  // On slow Firefox/CI, the app hasn't finished building its sidebar when
  // the test fills the box and clicks.
  await expect(page.getByRole('heading', { name: 'By category:' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'By brand:' })).toBeVisible();
  await expect(page.getByText('Fasteners')).toBeVisible();
  await expect(page.getByText('Amir')).toBeVisible();

  await homePage.searchBar.fill(searchTerm);
  await homePage.searchBtn.click();

  await expect(homePage.productCards.first()).toBeVisible();
  await expect(homePage.productCards).toHaveCount(6);

  const texts = await homePage.productCards.allInnerTexts();
  expect(texts.every((t) => t.includes(searchTerm))).toEqual(true);
});
