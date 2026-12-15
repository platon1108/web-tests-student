import { test, expect } from '../../fixtures/testboard.fixture.js';
import { advertisementData, photoPath } from '../../helpers/advertisements.js';
import { AdvertisementDetailsPage, CatalogPage } from '../../pages/advertisements.page.js';
import { CreateAdvertisementPage } from '../../pages/create-advertisement.page.js';
import { LoginPage } from '../../pages/login.page.js';
import { MainPage } from '../../pages/main.page.js';
import { MyAdvertisementsPage } from '../../pages/profile.page.js';

test('публикация объявления из формы и проверка в каталоге', async ({ authedPage, advertisements }) => {
  const data = advertisementData();
  const main = new MainPage(authedPage);
  const form = new CreateAdvertisementPage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const details = new AdvertisementDetailsPage(authedPage, data.title);

  await main.openCreateAdvertisement();
  await form.fill(data, photoPath);
  const created = await advertisements.capturePublication(authedPage, data.title, () => form.publish());
  await expect(form.form).toBeHidden();

  await main.openProfile();
  await expect(authedPage).toHaveURL(/\/my\/profile$/);
  await main.openMyAdvertisements();
  await expect(authedPage).toHaveURL(/\/my\/advertisements$/);
  await expect(new MyAdvertisementsPage(authedPage).title(data.title)).toBeVisible();

  await main.open();
  await catalog.search(data.title);
  const card = catalog.card(data.title);
  await expect(card.title).toHaveText(data.title);
  await card.open();
  await expect(authedPage).toHaveURL(new RegExp(`/advertisements/${created.id}$`));
  await expect(details.title).toHaveText(data.title);
  await expect(details.description).toHaveText(data.description);
  await expect(details.price).toHaveText(`${data.price.toLocaleString('ru-RU')} ₽`);
  await expect(details.quantity).toHaveText(`В наличии ${data.quantity} шт.`);
  await expect(details.photo).toBeVisible();
  await expect.poll(() => details.photo.evaluate(img => img.naturalWidth), {
    message: 'Фотография опубликованного объявления должна загрузиться',
  }).toBeGreaterThan(0);
});

test('пустая форма публикации показывает три обязательных поля', async ({ authedPage }) => {
  const main = new MainPage(authedPage);
  const form = new CreateAdvertisementPage(authedPage);

  await main.openCreateAdvertisement();
  await form.publish();

  await expect(form.form).toBeVisible();
  await expect(form.titleError).toBeVisible();
  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toBeVisible();
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toBeVisible();
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
});

for (const { name, overrides, field, message } of [
  {
    name: 'цена 1 000 001 ₽ блокирует публикацию',
    overrides: { price: 1_000_001 },
    field: 'priceError',
    message: 'Цена не должна превышать 1 000 000 ₽',
  },
  {
    name: 'количество 101 блокирует публикацию',
    overrides: { quantity: 101 },
    field: 'quantityError',
    message: 'Количество не должно превышать 100',
  },
]) {
  test(name, async ({ authedPage, advertisements, creationRequests }) => {
    const data = advertisementData(overrides);
    const main = new MainPage(authedPage);
    const form = new CreateAdvertisementPage(authedPage);

    await main.openCreateAdvertisement();
    await form.fill(data, photoPath);
    advertisements.track(data.title);
    await form.publish();

    await expect(form[field]).toBeVisible();
    await expect(form[field]).toHaveText(message);
    await expect(form.form).toBeVisible();
    await expect(form.title).toHaveValue(data.title);
    await expect(form.description).toHaveValue(data.description);
    await expect(form.price).toHaveValue(String(data.price));
    await expect(form.quantity).toHaveValue(String(data.quantity));
    await expect(form.photoPreview).toBeVisible();
    expect(creationRequests, 'Запрос на создание после отправки невалидной формы').toEqual([]);
  });
}

test('гость при открытии формы публикации попадает на страницу входа', async ({ page }) => {
  await new CreateAdvertisementPage(page).openDirectly();

  await expect(page).toHaveURL(/\/auth\/login$/);
  await expect(new LoginPage(page).heading).toBeVisible();
});
