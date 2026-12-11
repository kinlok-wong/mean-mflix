import { test, expect } from '../fixtures/api.fixture';
import { HealthApi } from '../api-clients/health.api';

test.describe('Health API', () => {

  test('should return API health status', async ({ request }) => {
    const healthApi = new HealthApi(request);
    const response = await healthApi.getHealth();

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);
    expect(body.message).toBe('Movie Explorer API is running');
    expect(body.data).toHaveProperty('environment');
    expect(body.data).toHaveProperty('timestamp');
  });

  test('should confirm database readiness', async ({ request }) => {
    const healthApi = new HealthApi(request);
    const response = await healthApi.getReadiness();

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.success).toBe(true);
  });

});