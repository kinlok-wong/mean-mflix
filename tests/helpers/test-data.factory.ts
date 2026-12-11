import { randomUUID } from 'node:crypto';

export interface TestUser {
  email: string;
  displayName: string;
  password: string;
  confirmPassword: string;
}

export function createTestUser(
  overrides: Partial<TestUser> = {}
): TestUser {
  const password = 'TestPassword123!';

  return {
    email: `test-${randomUUID()}@example.com`,
    displayName: 'Test User',
    password,
    confirmPassword: password,
    ...overrides,
  };
}