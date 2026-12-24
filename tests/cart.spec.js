import { test, expect } from './fixtures.js';

const product = 'Claw Hammer';
const quantity = '1';

test('add to cart', { tag: '@smoke' }, async ({ homePage, productPage, navbar }) => {
  await homePage.open();
  await homePage.clickProductByName(product);

  await productPage.addToCartBtn.click();
  await expect(productPage.alert).toBeVisible();
  await expect(navbar.cartQuantity).toHaveText(quantity);
});

test(
  'cart contents',
  { tag: '@regression' },
  async ({ homePage, productPage, navbar, cartPage }) => {
    await homePage.open();
    await homePage.clickProductByName(product);

    await productPage.addToCartBtn.click();
    await expect(productPage.alert).toBeVisible();

    await expect(navbar.cartQuantity).toHaveText(quantity);
    await navbar.goToCart();

    await expect(cartPage.productTitle).toHaveText(product);
    await expect(cartPage.productQuantity).toHaveValue(quantity);
  },
);
