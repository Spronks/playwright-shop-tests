import { BasePage } from './BasePage.js';

export class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.productName = this.page.getByTestId('product-name');
    this.increaseQuantity = this.page.getByTestId('increase-quantity');
    this.decreaseQuantity = this.page.getByTestId('decrease-quantity');
    this.addToCartBtn = this.page.getByTestId('add-to-cart');
    this.alert = this.page.getByRole('alert').filter({ hasText: 'Product added to shopping' });
  }
}
