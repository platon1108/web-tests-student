import { loadCredentials } from '../../configs/environment.js';
import { test, expect } from '../../fixtures/testboard.fixture.js';
import { LoginPage } from '../../pages/login.page.js';
import { MainPage } from '../../pages/main.page.js';
import { ProfilePage } from '../../pages/profile.page.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const main = new MainPage(page);
  const login = new LoginPage(page);

  await main.open();
  await main.openLogin();
  await login.submitEmptyForm();

  await expect(login.emailError).toHaveText('Email обязателен');
  await expect(login.passwordError).toHaveText('Пароль обязателен');
});

test('после входа через API профиль показывает email учебного пользователя', async ({ authedPage }) => {
  const email = new ProfilePage(authedPage).email(loadCredentials().email);

  await new MainPage(authedPage).openProfile();

  await expect(email).toBeVisible();
});
