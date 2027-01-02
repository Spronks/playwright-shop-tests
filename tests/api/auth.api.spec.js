import { test, expect } from '@playwright/test';
import { env } from '../../config/env.js';

test(
  'POST /users/login with valid credentials returns an access token',
  { tag: '@smoke' },
  async ({ request }) => {
    const response = await request.post(`${env.apiURL}/users/login`, {
      data: { email: env.userEmail, password: env.userPassword },
    });
    await expect(response).toBeOK();

    const body = await response.json();

    expect(body.access_token).toBeTruthy();
    expect(body.token_type).toBe('bearer');
  },
);
