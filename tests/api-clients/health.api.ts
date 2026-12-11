import type { APIRequestContext } from '@playwright/test';

export class HealthApi {
  constructor(
    private readonly request: APIRequestContext,
  ) {}

  async getHealth(headers?: Record<string, string>) {
    return this.request.get('/api/health', { headers });
  }

  async getReadiness(headers?: Record<string, string>) {
    return this.request.get('/api/health/ready', { headers });
  }
}