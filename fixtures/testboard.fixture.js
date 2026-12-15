import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';
import { AdvertisementApi, createdAdvertisement, isCreationRequest } from '../helpers/advertisements.js';

export const test = base.extend({
  auth: async ({ request }, use) => {
    await use(await login(request, loadCredentials()));
  },

  authedPage: async ({ page, auth }, use) => {
    await applyAuthToLocalStorage(page, auth);
    await use(page);
  },

  creationRequests: async ({ authedPage }, use) => {
    const urls = [];
    const record = request => {
      if (isCreationRequest(request)) urls.push(request.url());
    };
    authedPage.on('request', record);
    try {
      await use(urls);
    } finally {
      authedPage.off('request', record);
    }
  },

  advertisements: async ({ request, auth }, use) => {
    const api = new AdvertisementApi(request, auth);
    const pending = new Map();
    const remember = (title, advertisement) => {
      pending.set(title, advertisement.id);
      return advertisement;
    };

    try {
      await use({
        track(title) {
          pending.set(title, null);
        },
        async create(data) {
          pending.set(data.title, null);
          return remember(data.title, await api.create(data));
        },
        async capturePublication(page, title, publish) {
          pending.set(title, null);
          const created = page.waitForResponse(response => isCreationRequest(response.request()))
            .then(createdAdvertisement)
            .then(advertisement => remember(title, advertisement));
          const [advertisement] = await Promise.all([created, publish()]);
          return advertisement;
        },
      });
    } finally {
      const cleanup = await Promise.allSettled([...pending].map(async ([title, id]) => {
        if (id) {
          await api.deleteOwned(id);
        } else {
          const ads = await api.findOwnedByTitle(title);
          for (const ad of ads) await api.deleteOwned(ad.id);
        }
      }));
      const failures = cleanup.filter(result => result.status === 'rejected');
      if (failures.length) {
        throw new AggregateError(failures.map(result => result.reason), 'Ошибка очистки объявлений теста');
      }
    }
  },
});

export { expect };
