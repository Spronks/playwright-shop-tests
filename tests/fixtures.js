import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { CartPage } from '../pages/CartPage.js';
import { Navbar } from '../components/Navbar.js';
import { LoginPage } from '../pages/LoginPage.js';
import { ProfilePage } from '../pages/ProfilePage.js';
import { env } from '../config/env.js';

export const test = base.extend({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },
  productPage: async ({ page }, use) => {
    const productPage = new ProductPage(page);
    await use(productPage);
  },
  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },
  navbar: async ({ page }, use) => {
    const navbar = new Navbar(page);
    await use(navbar);
  },
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  profilePage: async ({ page }, use) => {
    const profilePage = new ProfilePage(page);
    await use(profilePage);
  },
  loggedInPage: async ({ page, request }, use) => {
    const response = await request.post(`${env.apiURL}/users/login`, {
      data: { email: env.userEmail, password: env.userPassword },
    });
    if (!response.ok()) {
      throw new Error(`Login failed with error ${response.status()}`);
    }

    const { access_token: accessToken } = await response.json();

    await page.addInitScript((token) => {
      // eslint-disable-next-line no-undef
      window.localStorage.setItem('auth-token', token);
    }, accessToken);

    await use(page);
  },
  cartWithProduct: async ({ page, request }, use) => {
    const product = 'Bolt Cutters';
    const searchProductRes = await request.fetch(`${env.apiURL}/products/search`, {
      method: 'QUERY',
      data: { q: product },
    });

    if (!searchProductRes.ok()) {
      throw new Error(`Error ${searchProductRes.status()} while searching for product`);
    }

    const { data } = await searchProductRes.json();
    const matchedProduct = data.find((el) => el.name === product);
    if (!matchedProduct) {
      throw new Error(`Error product not found`);
    }

    const response = await request.post(`${env.apiURL}/carts`, {
      data: {},
    });
    if (!response.ok()) {
      throw new Error(`Error ${response.status()} in creating the cart`);
    }
    const { id: cartId } = await response.json();

    const response2 = await request.post(`${env.apiURL}/carts/${cartId}`, {
      data: { product_id: matchedProduct.id, quantity: 1 },
    });
    if (!response2.ok()) {
      throw new Error(`Error ${response2.status()} while adding to the cart`);
    }

    await page.addInitScript(
      ({ cartId, quantity }) => {
        // eslint-disable-next-line no-undef
        window.sessionStorage.setItem('cart_id', cartId);
        // eslint-disable-next-line no-undef
        window.sessionStorage.setItem('cart_quantity', String(quantity));
      },
      { cartId, quantity: 1 },
    );

    await use(page);
  },
});

export { expect };
