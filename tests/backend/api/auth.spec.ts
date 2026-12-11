import { test, expect } from '../fixtures/api.fixture';
import jwt from 'jsonwebtoken';
import { AuthApi } from '../api-clients/auth.api';
import type { APIRequestContext } from '@playwright/test';
import { createTestUser } from '../helpers/test-data.factory';

test.describe('Authentication API - Registration', () => {

  test('should register a new user successfully', async ({ request, authApi }) => {
    
  const user = createTestUser();

  const response = await authApi.register(user);

    expect(response.status()).toBe(201);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.data.user).toMatchObject({
      email: user.email,
      displayName: user.displayName,
    });

    expect(body.data.user).toHaveProperty('_id');
    expect(body.data.user).not.toHaveProperty('password');
    expect(body.data.user).not.toHaveProperty('passwordHash');
  });

  test('should reject an invalid email address', async ({ request, authApi }) => {
    const user = createTestUser({ email: 'invalid-email' });
    const response = await authApi.register(user);

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject a password shorter than 12 characters', async ({ request, authApi }) => {
    const user = createTestUser({ password: 'Short123!', confirmPassword: 'Short123!' });
    const response = await authApi.register(user);

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject mismatched passwords', async ({ request, authApi }) => {
    const user = createTestUser({ password: 'SecurePassword123!', confirmPassword: 'DifferentPassword123!' });
    const response = await authApi.register(user);

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject duplicate email addresses', async ({ request, authApi }) => {
    
    const user = createTestUser();

    const firstResponse = await authApi.register(user);

    expect(firstResponse.status()).toBe(201);

    const secondResponse = await authApi.register(user);

    expect(secondResponse.status()).toBe(409);

    const body = await secondResponse.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Email address is already registered');
  });

  test('should reject unexpected registration fields', async ({ request, authApi }) => {
    const user = createTestUser({
      isAdmin: true,
    });

    const response = await authApi.register(user);

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

});

test.describe('Authentication API - Login', () => {

  test('should login successfully and return an access token', async ({ request, authApi }) => {
    
    const user = createTestUser();

    const registerResponse = await authApi.register(user);
    expect(registerResponse.status()).toBe(201);

    const { email, password } = user;

    const response = await authApi.login({ email, password });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);

    expect(body.data.user).toMatchObject({
      email: user.email,
      displayName: user.displayName,
    });

    expect(body.data.accessToken).toBeTruthy();
    expect(typeof body.data.accessToken).toBe('string');

    expect(body.data.user).not.toHaveProperty('password');
    expect(body.data.user).not.toHaveProperty('passwordHash');
  });

  test('should reject an incorrect password', async ({ request, authApi }) => {
    const user = createTestUser();

    const registerResponse = await authApi.register(user);
    expect(registerResponse.status()).toBe(201);

    const { email } = user;
    
    const response = await authApi.login({ email, password: 'WrongPassword123!' });

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Invalid email or password');
  });

  test('should reject an unknown email address', async ({ request, authApi }) => {
    
    const user = createTestUser();

    const response = await authApi.login({
      email: user.email,
      password: user.password,
    });

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Invalid email or password');
  });

  test('should reject a missing password', async ({ request, authApi }) => {
    
    const user = createTestUser();

    const response = await authApi.login({
      email: user.email,
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

  test('should reject an invalid email address', async ({ request, authApi }) => {
    
    const user = createTestUser({
      email: 'invalid-email',
    });

    const response = await authApi.login({
      email: user.email,
      password: user.password,
    });

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.success).toBe(false);
  });

});

async function createAndLoginUser(request: APIRequestContext) {
  const authApi = new AuthApi(request);
  const user = createTestUser({
    displayName: 'Protected Test User',
  });

  const registerResponse = await authApi.register(user);

  expect(registerResponse.status()).toBe(201);

  const loginResponse = await authApi.login({
    email: user.email,
    password: user.password,
  });

  expect(loginResponse.status()).toBe(200);

  const body = await loginResponse.json();

  return {
    email: user.email,
    accessToken: body.data.accessToken,
  };
}

test.describe('Authentication API - Protected Endpoint', () => {
  test('should return current user with a valid access token', async ({ request, authApi }) => {
    
    const { email, accessToken } = await createAndLoginUser(request);

    const response = await authApi.getCurrentUser(`Bearer ${accessToken}`);

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.data.user).toMatchObject({ email });
    expect(body.data.user).toHaveProperty('id');
  });

  test('should reject a request without an access token', async ({ request, authApi }) => {
    

    const response = await authApi.getCurrentUser();

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Authentication required');
  });

  test('should reject an invalid access token', async ({ request, authApi }) => {
    

    const response = await authApi.getCurrentUser('Bearer invalid.token.value');

    expect(response.status()).toBe(401);

    const body = await response.json();

    expect(body.success).toBe(false);
    expect(body.error.message).toBe('Invalid or expired access token');
  });
});

test('should reject an unsupported authorization scheme', async ({ request, authApi }) => {
  

  const response = await authApi.getCurrentUser('Basic abc123');

  expect(response.status()).toBe(401);

  const body = await response.json();

  expect(body.success).toBe(false);
  expect(body.error.message).toBe('Authentication required');
});

test('should reject an expired access token', async ({ request, authApi }) => {
  

  const expiredToken = jwt.sign(
    { email: 'expired@example.com' },
    process.env.JWT_SECRET!,
    {
      subject: '507f1f77bcf86cd799439011',
      expiresIn: -1,
      algorithm: 'HS256',
    }
  );

  const response = await authApi.getCurrentUser(`Bearer ${expiredToken}`);

  expect(response.status()).toBe(401);

  const body = await response.json();

  expect(body.success).toBe(false);
  expect(body.error.message).toBe('Invalid or expired access token');
});