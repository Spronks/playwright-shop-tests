export class Navbar {
  constructor(page) {
    this.page = page;
    this.home = this.page.getByTestId('nav-home');
    this.categories = this.page.getByTestId('nav-categories');
    this.contact = this.page.getByTestId('nav-contact');
    // Before sign in
    this.signIn = this.page.getByTestId('nav-sign-in');
    // After sign in
    this.userMenu = this.page.getByTestId('nav-menu');
    this.profile = this.page.getByTestId('nav-my-profile');
    // After adding to cart
    this.cart = this.page.getByTestId('nav-cart');
    this.cartQuantity = this.page.getByTestId('cart-quantity');
  }

  async goToProfile() {
    await this.userMenu.click();
    await this.profile.click();
  }

  async goToCart() {
    await this.cart.click();
  }
}
