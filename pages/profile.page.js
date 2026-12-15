export class ProfilePage {
  constructor(page) {
    this.content = page.getByRole('main');
  }

  email(address) {
    return this.content.getByText(address, { exact: true });
  }
}

export class MyAdvertisementsPage {
  constructor(page) {
    this.content = page.getByRole('main');
  }

  title(title) {
    return this.content.getByText(title, { exact: true });
  }
}
