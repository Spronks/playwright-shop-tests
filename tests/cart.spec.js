import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { CartPage } from '../pages/CartPage.js';
import { Navbar } from '../components/Navbar.js';

const product = 'Claw Hammer';
const quantity = '1';

test('add to cart', { tag: '@smoke' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const productPage = new ProductPage(page);
  const navbar = new Navbar(page);

  await homePage.open();
  await homePage.clickProductByName(product);

  await productPage.addToCartBtn.click();
  await expect(productPage.alert).toBeVisible();
  await expect(navbar.cartQuantity).toHaveText(quantity);
});

test('cart contents', { tag: '@regression' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const navbar = new Navbar(page);

  await homePage.open();
  await homePage.clickProductByName(product);

  await productPage.addToCartBtn.click();
  await expect(productPage.alert).toBeVisible();

  await expect(navbar.cartQuantity).toHaveText(quantity);
  await navbar.goToCart();

  await expect(cartPage.productTitle).toHaveText(product);
  await expect(cartPage.productQuantity).toHaveValue(quantity);
});
