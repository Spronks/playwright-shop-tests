import { test, expect } from './fixtures.js';

const product = 'Bolt Cutters';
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
  // eslint-disable-next-line no-unused-vars
  async ({ homePage, navbar, cartPage, cartWithProduct }) => {
    await homePage.open();

    await expect(navbar.cartQuantity).toHaveText(quantity);
    await navbar.goToCart();

    await expect(cartPage.productTitle).toHaveText(product);
    await expect(cartPage.productQuantity).toHaveValue(quantity);
  },
);
