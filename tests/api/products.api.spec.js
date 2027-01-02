import { test, expect } from '@playwright/test';
import { env } from '../../config/env.js';

test('QUERY with param returns an array of products', { tag: '@smoke' }, async ({ request }) => {
  const product = 'hammer';
  const response = await request.fetch(`${env.apiURL}/products/search`, {
    method: 'QUERY',
    data: { q: product },
  });

  await expect(response).toBeOK();

  const { data } = await response.json();
  expect(data.length).toBeGreaterThan(0);

  const mismatches = data.filter(
    (prod) => !prod.name.toLowerCase().includes(product.toLowerCase()),
  );
  expect(mismatches.map((prod) => prod.name)).toEqual([]);
});
