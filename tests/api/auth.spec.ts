
import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

import jwt from 'jsonwebtoken';

test.describe('Authentication API - Registration', () => {

  test('should register a new user successfully', async ({ request }) => {
    const email = `test-${randomUUID()}@example.com`;

    const response = await request.post('/api/v1/auth/register', {
      data: {
        email,
        displayName: 'Test User',
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
      },
    });

    expect(response.status()).toBe(201);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.data.user).toMatchObject({
      email,
      displayName: 'Test User',
    });

    expect(body.data.user).toHaveProperty('_id');
    expect(body.data.user).not.toHaveProperty('password');
    expect(body.data.user).not.toHaveProperty('passwordHash');
  });

  test('should reject an invalid email address', async ({ request }) => {
    const response = await request.post('/api/v1/auth/register', {
      data: {
        email: 'invalid-email',
        displayName: 'Test User',
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject a password shorter than 12 characters', async ({ request }) => {
    const response = await request.post('/api/v1/auth/register', {
      data: {
        email: `test-${randomUUID()}@example.com`,
        displayName: 'Test User',
        password: 'Short123!',
        confirmPassword: 'Short123!',
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject mismatched passwords', async ({ request }) => {
    const response = await request.post('/api/v1/auth/register', {
      data: {
        email: `test-${randomUUID()}@example.com`,
        displayName: 'Test User',
        password: 'SecurePassword123!',
        confirmPassword: 'DifferentPassword123!',
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject duplicate email addresses', async ({ request }) => {
    const email = `duplicate-${randomUUID()}@example.com`;

    const userData = {
      email,
      displayName: 'Duplicate Test',
      password: 'SecurePassword123!',
      confirmPassword: 'SecurePassword123!',
    };

    const firstResponse = await request.post('/api/v1/auth/register', {
      data: userData,
    });

    expect(firstResponse.status()).toBe(201);

    const secondResponse = await request.post('/api/v1/auth/register', {
      data: userData,
    });

    expect(secondResponse.status()).toBe(409);

    const body = await secondResponse.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Email address is already registered');
  });

  test('should reject unexpected registration fields', async ({ request }) => {
    const response = await request.post('/api/v1/auth/register', {
      data: {
        email: `admin-${randomUUID()}@example.com`,
        displayName: 'Test Admin',
        password: 'SecurePassword123!',
        confirmPassword: 'SecurePassword123!',
        isAdmin: true,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

});

test.describe('Authentication API - Login', () => {

  async function createTestUser(request: any) {
    const email = `login-${randomUUID()}@example.com`;
    const password = 'SecurePassword123!';

    const response = await request.post('/api/v1/auth/register', {
      data: {
        email,
        displayName: 'Login Test User',
        password,
        confirmPassword: password,
      },
    });

    expect(response.status()).toBe(201);

    return { email, password };
  }

  test('should login successfully and return an access token', async ({ request }) => {
    const { email, password } = await createTestUser(request);

    const response = await request.post('/api/v1/auth/login', {
      data: { email, password },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);

    expect(body.data.user).toMatchObject({
      email,
      displayName: 'Login Test User',
    });

    expect(body.data.accessToken).toBeTruthy();
    expect(typeof body.data.accessToken).toBe('string');

    expect(body.data.user).not.toHaveProperty('password');
    expect(body.data.user).not.toHaveProperty('passwordHash');
  });

  test('should reject an incorrect password', async ({ request }) => {
    const { email } = await createTestUser(request);

    const response = await request.post('/api/v1/auth/login', {
      data: {
        email,
        password: 'WrongPassword123!',
      },
    });

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Invalid email or password');
  });

  test('should reject an unknown email address', async ({ request }) => {
    const response = await request.post('/api/v1/auth/login', {
      data: {
        email: `unknown-${randomUUID()}@example.com`,
        password: 'SecurePassword123!',
      },
    });

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Invalid email or password');
  });

  test('should reject a missing password', async ({ request }) => {
    const response = await request.post('/api/v1/auth/login', {
      data: {
        email: `missing-${randomUUID()}@example.com`,
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject an invalid email address', async ({ request }) => {
    const response = await request.post('/api/v1/auth/login', {
      data: {
        email: 'invalid-email',
        password: 'SecurePassword123!',
      },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

});

test.describe('Authentication API - Protected Endpoint', () => {

  async function createAndLoginUser(request: any) {
    const email = `protected-${randomUUID()}@example.com`;
    const password = 'SecurePassword123!';

    const registerResponse = await request.post('/api/v1/auth/register', {
      data: {
        email,
        displayName: 'Protected Test User',
        password,
        confirmPassword: password,
      },
    });

    expect(registerResponse.status()).toBe(201);

    const loginResponse = await request.post('/api/v1/auth/login', {
      data: { email, password },
    });

    expect(loginResponse.status()).toBe(200);

    const body = await loginResponse.json();

    return {
      email,
      accessToken: body.data.accessToken,
    };
  }

  test('should return current user with a valid access token', async ({ request }) => {
    const { email, accessToken } = await createAndLoginUser(request);

    const response = await request.get('/api/v1/auth/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.data.user).toMatchObject({
      email,
    });

    expect(body.data.user).toHaveProperty('id');
  });

  test('should reject a request without an access token', async ({ request }) => {
    const response = await request.get('/api/v1/auth/me');

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Authentication required');
  });

  test('should reject an invalid access token', async ({ request }) => {
    const response = await request.get('/api/v1/auth/me', {
      headers: {
        Authorization: 'Bearer invalid.token.value',
      },
    });

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Invalid or expired access token');
  });

});

test('should reject an expired access token', async ({ request }) => {
  const expiredToken = jwt.sign(
    {
      email: 'expired@example.com',
    },
    process.env.JWT_SECRET!,
    {
      subject: '507f1f77bcf86cd799439011',
      expiresIn: -1,
      algorithm: 'HS256',
    }
  );

  const response = await request.get('/api/v1/auth/me', {
    headers: {
      Authorization: `Bearer ${expiredToken}`,
    },
  });

  expect(response.status()).toBe(401);

  const body = await response.json();

  expect(body.success).toBe(false);
  expect(body.error.message).toBe('Invalid or expired access token');
});

test('should reject an unsupported authorization scheme', async ({ request }) => {
  const response = await request.get('/api/v1/auth/me', {
    headers: {
      Authorization: 'Basic abc123',
    },
  });

  expect(response.status()).toBe(401);

  const body = await response.json();

  expect(body.success).toBe(false);
  expect(body.error.message).toBe('Authentication required');
});