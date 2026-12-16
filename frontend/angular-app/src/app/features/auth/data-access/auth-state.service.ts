import { computed, Injectable, signal } from '@angular/core';

import { AuthUser } from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthStateService {
  private readonly currentUser = signal<AuthUser | null>(null);

  readonly user = this.currentUser.asReadonly();

  readonly isAuthenticated = computed(
    () => this.currentUser() !== null
  );

  setUser(user: AuthUser): void {
    this.currentUser.set(user);
  }

  clearUser(): void {
    this.currentUser.set(null);
  }
}