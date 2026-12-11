import { test as base } from '@playwright/test';
import { AuthApi } from '../api-clients/auth.api';
import { MovieApi } from '../api-clients/movie.api';

interface ApiFixtures {
  authApi: AuthApi;
  movieApi: MovieApi;
}

export const test = base.extend<ApiFixtures>({
  authApi: async ({ request }, use) => {
    const authApi = new AuthApi(request);
    await use(authApi);
  },

  movieApi: async ({ request }, use) => {
    const movieApi = new MovieApi(request);
    await use(movieApi);
  },
});

export { expect } from '@playwright/test';