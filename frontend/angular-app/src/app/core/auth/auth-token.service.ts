import { Injectable, signal } from '@angular/core';

const TOKEN_STORAGE_KEY = 'movie-explorer-access-token';

@Injectable({
  providedIn: 'root',
})
export class AuthTokenService {
  private readonly accessToken = signal<string | null>(
    this.getStoredToken()
  );

  readonly token = this.accessToken.asReadonly();

  private getStoredToken(): string | null {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  }

  setToken(token: string): void {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    this.accessToken.set(token);
  }

  clearToken(): void {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    this.accessToken.set(null);
  }

  getToken(): string | null {
    return this.accessToken();
  }

  isAuthenticated(): boolean {
    return this.accessToken() !== null;
  }
}