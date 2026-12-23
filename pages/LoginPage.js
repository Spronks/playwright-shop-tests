import { BasePage } from './BasePage.js';
import { env } from '../config/env.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.email = this.page.locator('[data-test="email"]');
    this.password = this.page.locator('[data-test="password"]');
    this.loginBtn = this.page.locator('[data-test="login-submit"]');
  }

  async login(email = env.userEmail, password = env.userPassword) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.loginBtn.click();
  }

  async open() {
    await this.goto('/auth/login');
  }
}
