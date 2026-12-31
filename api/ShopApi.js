import { env } from '../config/env.js';

export class ShopApi {
  constructor(request) {
    this.request = request;
  }

  async findProductByName(name) {
    const searchProductRes = await this.request.fetch(`${env.apiURL}/products/search`, {
      method: 'QUERY',
      data: { q: name },
    });

    if (!searchProductRes.ok()) {
      throw new Error(`Error ${searchProductRes.status()} while searching for product`);
    }

    const { data } = await searchProductRes.json();
    const matchedProduct = data.find((el) => el.name === name);
    if (!matchedProduct) {
      throw new Error(`Product ${name} not found in search results`);
    }

    return matchedProduct;
  }

  async createCart() {
    const response = await this.request.post(`${env.apiURL}/carts`, {
      data: {},
    });
    if (!response.ok()) {
      throw new Error(`Error ${response.status()} in creating the cart`);
    }
    const { id: cartId } = await response.json();
    return cartId;
  }

  async addToCart(cartId, productId, quantity) {
    const response = await this.request.post(`${env.apiURL}/carts/${cartId}`, {
      data: {
        product_id: productId,
        quantity,
      },
    });
    return response;
  }
}
