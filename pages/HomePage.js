import { BasePage } from './BasePage.js';

export class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.productCards = this.page.getByTestId(/^product-[A-Z0-9]+$/);
    this.searchBar = this.page.getByTestId('search-query');
    this.searchBtn = this.page.getByTestId('search-submit');
  }

  async open() {
    await this.goto('/');
  }

  async clickProduct(index) {
    await this.productCards.nth(index).click();
  }

  async clickProductByName(name) {
    await this.page.getByRole('heading', { name: name, exact: true }).click();
  }

  async getProductName(index) {
    return (await this.productCards.nth(index).getByTestId('product-name').innerText()).trim();
  }
}
