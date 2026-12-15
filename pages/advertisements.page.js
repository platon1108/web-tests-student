class AdvertisementCard {
  constructor(root) {
    this.root = root;
    this.title = root.getByTestId('ad-card-title');
    this.heart = root.getByTestId('favorite-button');
  }

  async open() {
    await this.title.click();
  }

  async toggleFavorite() {
    await this.heart.click();
  }
}

class AdvertisementList {
  constructor(page) {
    this.page = page;
    this.cards = page.getByTestId('advertisement-card');
  }

  card(title) {
    return new AdvertisementCard(this.cards.filter({
      has: this.page.getByRole('heading', { name: title, exact: true }),
    }));
  }
}

export class CatalogPage extends AdvertisementList {
  async search(title) {
    await this.page.getByTestId('search-input').fill(title);
  }
}

export class FavoritesPage extends AdvertisementList {
  constructor(page) {
    super(page);
    this.heading = page.getByTestId('favorites-title');
    this.emptyMessage = page.getByRole('heading', { name: 'В избранном пока пусто', exact: true });
    this.searchInput = page.getByTestId('favorites-search');
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async reload() {
    await this.page.reload();
  }
}

export class AdvertisementDetailsPage {
  constructor(page, title) {
    this.title = page.getByTestId('ad-title');
    this.description = page.getByTestId('ad-description');
    this.price = page.getByTestId('ad-price');
    this.quantity = page.getByTestId('ad-quantity');
    this.photo = page.getByRole('img', { name: `${title} - фото 1`, exact: true });
  }
}
