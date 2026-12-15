import { test, expect } from '../../fixtures/testboard.fixture.js';
import { advertisementData } from '../../helpers/advertisements.js';
import { CatalogPage, FavoritesPage } from '../../pages/advertisements.page.js';
import { MainPage } from '../../pages/main.page.js';

test('при первом входе у гостя нет избранных объявлений', async ({ page }) => {
  const main = new MainPage(page);
  const favorites = new FavoritesPage(page);

  await main.open();
  await main.openGuestFavorites();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('гость добавляет объявление с тем же названием и ID в избранное', async ({ page, advertisements }) => {
  const { id, title } = await advertisements.create(advertisementData());
  const main = new MainPage(page);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await main.open();
  await catalog.search(title);
  const card = catalog.card(title);
  await card.toggleFavorite();
  await expect(card.heart).toHaveAttribute('aria-pressed', 'true');
  await main.openGuestFavorites();

  const favorite = favorites.card(title);
  await expect(favorite.title).toHaveText(title);
  await favorite.open();
  await expect(page).toHaveURL(new RegExp(`/advertisements/${id}$`));
});

test('избранное и выбранное сердечко сохраняются после обновления', async ({ page, advertisements }) => {
  const { title } = await advertisements.create(advertisementData());
  const main = new MainPage(page);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await main.open();
  await catalog.search(title);
  await catalog.card(title).toggleFavorite();
  await main.openGuestFavorites();
  const favorite = favorites.card(title);
  await expect(favorite.title).toHaveText(title);
  await favorites.reload();

  await expect(favorite.title).toHaveText(title);
  await expect(favorite.heart).toHaveAttribute('aria-pressed', 'true');
});

test('снятие сердечка в избранном удаляет карточку и снимает выбор в каталоге', async ({ page, advertisements }) => {
  const { title } = await advertisements.create(advertisementData());
  const main = new MainPage(page);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await main.open();
  await catalog.search(title);
  await catalog.card(title).toggleFavorite();
  await main.openGuestFavorites();
  const favorite = favorites.card(title);
  await favorite.toggleFavorite();

  await expect(favorite.root).toHaveCount(0);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await main.open();
  await catalog.search(title);
  await expect(catalog.card(title).heart).toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений скрывает карточки, а очистка возвращает обе', async ({ page, advertisements }) => {
  const first = await advertisements.create(advertisementData());
  const second = await advertisements.create(advertisementData());
  const main = new MainPage(page);
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  await main.open();
  for (const { title } of [first, second]) {
    await catalog.search(title);
    await catalog.card(title).toggleFavorite();
  }
  await main.openGuestFavorites();
  await expect(favorites.cards).toHaveCount(2);
  await favorites.search('несовпадающееслово');

  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();

  await favorites.search('');
  await expect(favorites.cards).toHaveCount(2);
  for (const { title } of [first, second]) {
    const favorite = favorites.card(title);
    await expect(favorite.title).toHaveText(title);
    await expect(favorite.heart).toHaveAttribute('aria-pressed', 'true');
  }
});
