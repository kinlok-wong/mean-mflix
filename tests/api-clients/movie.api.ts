import type { APIRequestContext } from '@playwright/test';

export class MovieApi {
  constructor(
    private readonly request: APIRequestContext,
  ) {}

  async getMovies(params?: Record<string, string | number>) {
    return this.request.get('/api/v1/movies', {
      params,
    });
  }

  async getGenres() {
    return this.request.get('/api/v1/movies/genres');
  }

  async getRelatedMovies(movieId: string) {
    return this.request.get(`/api/v1/movies/${movieId}/related`);
  }

  async getMovieById(movieId: string) {
    return this.request.get(`/api/v1/movies/${movieId}`);
  }

  async getMovieDetails(movieId: string) {
    return this.request.get(`/api/v1/movies/${movieId}/details`);
  }
}