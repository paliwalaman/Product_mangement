const baseUrl = process.env.API_URL || 'http://127.0.0.1:3001/api';
const suffix = `API Test ${Date.now()}`;
let categoryId;
let brandId;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${path}: ${body?.message || response.statusText}`);
  return body;
}

try {
  await request('/health');
  const before = await request('/bootstrap');
  if (!Array.isArray(before.brands) || !Array.isArray(before.categories)) throw new Error('Bootstrap response has an invalid shape.');

  const category = await request('/categories', { method: 'POST', body: JSON.stringify({ name: `${suffix} category` }) });
  categoryId = category.id;
  const brand = await request('/brands', {
    method: 'POST',
    body: JSON.stringify({ brandName: suffix, website: 'https://example.test', country: 'Test country', categories: [categoryId], models: ['Initial model'] })
  });
  brandId = brand.id;

  const created = await request('/bootstrap');
  const createdBrand = created.brands.find((item) => item.id === brandId);
  if (!createdBrand || createdBrand.models.length !== 1 || !createdBrand.categories.includes(categoryId)) throw new Error('Created brand was not returned correctly.');

  await request(`/models/${createdBrand.models[0].id}`, { method: 'PATCH', body: JSON.stringify({ name: 'Renamed model' }) });
  await request(`/brands/${brandId}`, {
    method: 'PUT',
    body: JSON.stringify({ brandName: `${suffix} updated`, website: 'https://example.test/updated', country: 'Updated country', categories: [categoryId], models: [{ name: 'Renamed model', categoryId }] })
  });
  await request(`/brands/${brandId}`, { method: 'DELETE' });
  brandId = undefined;
  await request(`/categories/${categoryId}`, { method: 'DELETE' });
  categoryId = undefined;
  console.log('API integration test passed.');
} finally {
  // Keep the database clean if a check after creation fails.
  if (brandId) await request(`/brands/${brandId}`, { method: 'DELETE' }).catch(() => {});
  if (categoryId) await request(`/categories/${categoryId}`, { method: 'DELETE' }).catch(() => {});
}
