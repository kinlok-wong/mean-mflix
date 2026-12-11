
import type { APIRequestContext } from '@playwright/test';

export interface RegisterRequest {
  email: string;
  displayName: string;
  password: string;
  confirmPassword: string;

  // Allows testing unexpected fields such as isAdmin.
  [key: string]: unknown;
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export class AuthApi {
  constructor(
    private readonly request: APIRequestContext,
  ) {}

  async register(data: RegisterRequest) {
    return this.request.post('/api/v1/auth/register', {
      data,
    });
  }

  async login(data: LoginRequest) {
    return this.request.post('/api/v1/auth/login', {
      data,
    });
  }

  async getCurrentUser(authorization?: string) {
    if (!authorization) {
      return this.request.get('/api/v1/auth/me');
    }

    return this.request.get('/api/v1/auth/me', {
      headers: {
        Authorization: authorization,
      },
    });
  }
}
