import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error(`Вход учебного пользователя через API завершился HTTP ${response.status()}`);
  }

  const { user, token } = await response.json();
  if (!user?.id || !token) {
    throw new Error('Ответ входа через API не содержит пользователя или токен');
  }
  return { user, token };
}

export async function applyAuthToLocalStorage(page, auth) {
  await page.addInitScript(({ origin, user, token }) => {
    if (location.origin === origin) {
      localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
      localStorage.setItem('auth_user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
    }
  }, { origin: new URL(baseURL).origin, ...auth });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
