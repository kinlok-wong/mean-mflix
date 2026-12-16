import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';

import { AuthTokenService } from '../../../core/auth/auth-token.service';
import { AuthApiService } from './auth-api.service';
import { AuthStateService } from './auth-state.service';

import {
  LoginRequest,
  RegisterRequest,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly authApi = inject(AuthApiService);
  private readonly authToken = inject(AuthTokenService);
  private readonly authState = inject(AuthStateService);

  readonly user = this.authState.user;
  readonly isAuthenticated = this.authState.isAuthenticated;

  register(payload: RegisterRequest) {
    return this.authApi.register(payload);
  }

  login(payload: LoginRequest) {
    return this.authApi.login(payload).pipe(
      tap((response) => {
        this.authToken.setToken(response.data.accessToken);
        this.authState.setUser(response.data.user);
      })
    );
  }

  logout(): void {
    this.authToken.clearToken();
    this.authState.clearUser();
  }

  loadCurrentUser() {
    return this.authApi.getCurrentUser().pipe(
      tap((response) => {
        this.authState.setUser(response.data.user);
      })
    );
  }
}