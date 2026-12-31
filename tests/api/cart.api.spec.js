import { test, expect } from '@playwright/test';
import { ShopApi } from '../../api/ShopApi.js';

test(
  'search a product, create a cart and add the product to cart',
  { tag: '@smoke' },
  async ({ request }) => {
    const product = 'Bolt Cutters';

    const shopAPI = new ShopApi(request);
    const matchedProduct = await shopAPI.findProductByName(product);
    const cartId = await shopAPI.createCart();

    const response = await shopAPI.addToCart(cartId, matchedProduct.id, 1);
    await expect(response).toBeOK();
    const body = await response.json();
    expect(body.result).toBe('item added or updated');
  },
);

test(
  'return 404 error when we try to add an invalid product id to the cart',
  { tag: '@regression' },
  async ({ request }) => {
    const shopAPI = new ShopApi(request);
    const invalidProductId = 'notAValidID';
    const cartId = await shopAPI.createCart();

    const response = await shopAPI.addToCart(cartId, invalidProductId, 1);
    expect(response.status()).toBe(404);

    const body = await response.json();
    expect(body.message).toBe('Resource not found');
  },
);
