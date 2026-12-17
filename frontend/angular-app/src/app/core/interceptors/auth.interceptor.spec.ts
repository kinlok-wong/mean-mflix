import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest';

import { TestBed } from '@angular/core/testing';

import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import { API_CONFIG } from '../config/api.config';
import { AuthTokenService } from '../auth/auth-token.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const API_BASE_URL = 'http://localhost:3000/api';
  const ACCESS_TOKEN = 'test-access-token';

  let http: HttpClient;
  let httpTestingController: HttpTestingController;

  const authTokenServiceMock = {
    getToken: vi.fn(),
  };

  beforeEach(() => {
    authTokenServiceMock.getToken.mockReset();
    authTokenServiceMock.getToken.mockReturnValue(ACCESS_TOKEN);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([authInterceptor])
        ),
        provideHttpClientTesting(),
        {
          provide: AuthTokenService,
          useValue: authTokenServiceMock,
        },
        {
          provide: API_CONFIG,
          useValue: {
            baseUrl: API_BASE_URL,
          },
        },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should attach the Bearer token to API requests', () => {
    http.get(`${API_BASE_URL}/movies`).subscribe();

    const request = httpTestingController.expectOne(
      `${API_BASE_URL}/movies`
    );

    expect(
      request.request.headers.get('Authorization')
    ).toBe(`Bearer ${ACCESS_TOKEN}`);

    request.flush({});
  });

  it('should not attach a token when the user is not authenticated', () => {
    authTokenServiceMock.getToken.mockReturnValue(null);

    http.get(`${API_BASE_URL}/movies`).subscribe();

    const request = httpTestingController.expectOne(
      `${API_BASE_URL}/movies`
    );

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

  it('should not attach the token to external requests', () => {
    http.get('https://third-party.example.com/data').subscribe();

    const request = httpTestingController.expectOne(
      'https://third-party.example.com/data'
    );

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

  it('should not attach the token to URLs that only partially match the API base URL', () => {
    http.get(`${API_BASE_URL}-external/movies`).subscribe();

    const request = httpTestingController.expectOne(
      `${API_BASE_URL}-external/movies`
    );

    expect(
      request.request.headers.has('Authorization')
    ).toBe(false);

    request.flush({});
  });

  it('should preserve an existing Authorization header', () => {
    http.get(`${API_BASE_URL}/movies`, {
      headers: {
        Authorization: 'Basic existing-token',
      },
    }).subscribe();

    const request = httpTestingController.expectOne(
      `${API_BASE_URL}/movies`
    );

    expect(
      request.request.headers.get('Authorization')
    ).toBe('Basic existing-token');

    request.flush({});
  });
});