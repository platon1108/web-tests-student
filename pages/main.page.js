export class MainPage {
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/');
  }

  async openLogin() {
    await this.page.getByTestId('login-button-desktop').click();
  }

  async openCreateAdvertisement() {
    await this.page.getByTestId('create-ad-button-desktop').click();
  }

  async openProfile() {
    await this.page.getByTestId('user-menu-button').click();
    await this.page.getByTestId('profile-link').click();
  }

  async openMyAdvertisements() {
    await this.page.getByTestId('my-ads-link').click();
  }

  async openGuestFavorites() {
    await this.page.getByTestId('favorites-link-guest').click();
  }
}
