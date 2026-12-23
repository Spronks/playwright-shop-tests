import { BasePage } from './BasePage.js';

export class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.productTitle = this.page.getByTestId('product-title');
    this.productQuantity = this.page.getByTestId('product-quantity');
  }
}
