import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { baseURL } from '../configs/environment.js';

const advertisementPath = '/api/v1/advertisement';
export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  return {
    title: `ПР4 ${randomUUID()}`,
    description: 'Объявление для проверки публикации на учебном стенде.',
    price: 2450,
    quantity: 3,
    ...overrides,
  };
}

export function isCreationRequest(request) {
  const url = new URL(request.url());
  return url.origin === new URL(baseURL).origin
    && url.pathname === advertisementPath
    && request.method() === 'POST';
}

export async function createdAdvertisement(response) {
  if (response.status() !== 201) {
    throw new Error(`Создание объявления завершилось HTTP ${response.status()}, ожидался 201. Ответ: ${await response.text()}`);
  }
  const advertisement = await response.json();
  if (!advertisement.id) {
    throw new Error('Ответ о создании объявления не содержит ID');
  }
  return advertisement;
}

export class AdvertisementApi {
  constructor(request, auth) {
    this.request = request;
    this.ownerId = auth.user.id;
    this.headers = { Authorization: `Bearer ${auth.token}` };
  }

  async create(data) {
    const response = await this.request.post(advertisementPath, {
      headers: this.headers,
      multipart: { ...data, photos: createReadStream(photoPath) },
    });
    return createdAdvertisement(response);
  }

  async findOwnedByTitle(title) {
    const response = await this.request.get('/api/v1/my/advertisements', {
      headers: this.headers,
      params: { search: title },
    });
    if (!response.ok()) {
      throw new Error(`Поиск объявления для очистки завершился HTTP ${response.status()}`);
    }
    const { items } = await response.json();
    return (items ?? []).filter(ad => ad.title === title && ad.user_id === this.ownerId);
  }

  async deleteOwned(id) {
    const options = { headers: this.headers, params: { id } };
    const current = await this.request.get(advertisementPath, options);
    if (current.status() === 404) return;
    if (!current.ok()) {
      throw new Error(`Проверка владельца объявления ${id} завершилась HTTP ${current.status()}`);
    }
    const { user_id: ownerId } = await current.json();
    if (ownerId !== this.ownerId) {
      throw new Error(`Нельзя удалить объявление ${id}: ID владельца отличается от ID учебного пользователя`);
    }

    const deleted = await this.request.delete(advertisementPath, options);
    if (![204, 404].includes(deleted.status())) {
      throw new Error(`Удаление объявления ${id} завершилось HTTP ${deleted.status()}`);
    }
  }
}
