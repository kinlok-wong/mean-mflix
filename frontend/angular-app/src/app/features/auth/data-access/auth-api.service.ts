import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../../../core/config/api.config';

import {
  AuthResponse,
  CurrentUserResponse,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(API_CONFIG);

  private readonly endpoint = `${this.apiConfig.baseUrl}/auth`;

  register(
    payload: RegisterRequest
  ): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(
      `${this.endpoint}/register`,
      payload
    );
  }

  login(
    payload: LoginRequest
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `${this.endpoint}/login`,
      payload
    );
  }

  getCurrentUser(): Observable<CurrentUserResponse> {
    return this.http.get<CurrentUserResponse>(
      `${this.endpoint}/me`
    );
  }
}