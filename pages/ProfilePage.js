import { BasePage } from './BasePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.firstName = this.page.getByTestId('first-name');
    this.lastName = this.page.getByTestId('last-name');
    this.email = this.page.getByTestId('email');
  }
}
