import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from 'vitest';

import { AuthApiService } from './auth-api.service';
import { API_CONFIG } from '../../../core/config/api.config';

describe('AuthApiService', () => {
  const API_BASE_URL = 'http://localhost:3000/api';
  const AUTH_ENDPOINT = `${API_BASE_URL}/auth`;

  let service: AuthApiService;
  let httpTestingController: HttpTestingController;

  const registerPayload = {
    email: 'test@example.com',
    displayName: 'Test User',
    password: 'Password12345',
    confirmPassword: 'Password12345',
  };

  const loginPayload = {
    email: 'test@example.com',
    password: 'Password12345',
  };

  const registerResponse = {
    success: true,
  };

  const authResponse = {
    success: true,
    data: {
      accessToken: 'test-access-token',
      user: {
        id: 'user-123',
        email: 'test@example.com',
        displayName: 'Test User',
      },
    },
  };

  const currentUserResponse = {
    success: true,
    data: {
      user: {
        id: 'user-123',
        email: 'test@example.com',
        displayName: 'Test User',
      },
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: API_CONFIG,
          useValue: {
            baseUrl: API_BASE_URL,
          },
        },
      ],
    });

    service = TestBed.inject(AuthApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(service).toBeTruthy();
  });

  describe('register', () => {
    it('should send a POST request with the registration payload', () => {
      service.register(registerPayload).subscribe();

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/register`
      );

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual(registerPayload);

      request.flush(registerResponse);
    });

    it('should return the registration response', () => {
      let result: unknown;

      service.register(registerPayload).subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/register`
      );

      request.flush(registerResponse);

      expect(result).toEqual(registerResponse);
    });

    it('should propagate registration HTTP errors', () => {
      let error: unknown;

      service.register(registerPayload).subscribe({
        error: (err: unknown) => {
          error = err;
        },
      });

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/register`
      );

      request.flush(
        { message: 'Registration failed.' },
        { status: 500, statusText: 'Server Error' }
      );

      expect(error).toMatchObject({
        status: 500,
      });
    });
  });

  describe('login', () => {
    it('should send a POST request with the login payload', () => {
      service.login(loginPayload).subscribe();

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/login`
      );

      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual(loginPayload);

      request.flush(authResponse);
    });

    it('should return the authentication response', () => {
      let result: unknown;

      service.login(loginPayload).subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/login`
      );

      request.flush(authResponse);

      expect(result).toEqual(authResponse);
    });

    it('should propagate login HTTP errors', () => {
      let error: unknown;

      service.login(loginPayload).subscribe({
        error: (err: unknown) => {
          error = err;
        },
      });

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/login`
      );

      request.flush(
        { message: 'Invalid credentials.' },
        { status: 401, statusText: 'Unauthorized' }
      );

      expect(error).toMatchObject({
        status: 401,
      });
    });
  });

  describe('getCurrentUser', () => {
    it('should send a GET request to the current user endpoint', () => {
      service.getCurrentUser().subscribe();

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/me`
      );

      expect(request.request.method).toBe('GET');

      request.flush(currentUserResponse);
    });

    it('should return the current user response', () => {
      let result: unknown;

      service.getCurrentUser().subscribe((response) => {
        result = response;
      });

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/me`
      );

      request.flush(currentUserResponse);

      expect(result).toEqual(currentUserResponse);
    });

    it('should propagate current user HTTP errors', () => {
      let error: unknown;

      service.getCurrentUser().subscribe({
        error: (err: unknown) => {
          error = err;
        },
      });

      const request = httpTestingController.expectOne(
        `${AUTH_ENDPOINT}/me`
      );

      request.flush(
        { message: 'Unauthorized.' },
        { status: 401, statusText: 'Unauthorized' }
      );

      expect(error).toMatchObject({
        status: 401,
      });
    });
  });
});