import { TestBed } from '@angular/core/testing';
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from 'vitest';

import { AuthTokenService } from './auth-token.service';

describe('AuthTokenService', () => {
  const TOKEN_STORAGE_KEY = 'movie-explorer-access-token';
  const TEST_TOKEN = 'test-access-token';

  let service: AuthTokenService;

  beforeEach(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);

    TestBed.configureTestingModule({
      providers: [AuthTokenService],
    });
  });

  afterEach(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  });

  it('should be created', () => {
    service = TestBed.inject(AuthTokenService);

    expect(service).toBeTruthy();
  });

  it('should initially have no token when sessionStorage is empty', () => {
    service = TestBed.inject(AuthTokenService);

    expect(service.token()).toBeNull();
    expect(service.getToken()).toBeNull();
  });

  it('should initialize the token from sessionStorage', () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, TEST_TOKEN);

    service = TestBed.inject(AuthTokenService);

    expect(service.getToken()).toBe(TEST_TOKEN);
    expect(service.token()).toBe(TEST_TOKEN);
  });

  it('should store the token in sessionStorage when setToken is called', () => {
    service = TestBed.inject(AuthTokenService);

    service.setToken(TEST_TOKEN);

    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe(TEST_TOKEN);
  });

  it('should update the token signal when setToken is called', () => {
    service = TestBed.inject(AuthTokenService);

    service.setToken(TEST_TOKEN);

    expect(service.token()).toBe(TEST_TOKEN);
    expect(service.getToken()).toBe(TEST_TOKEN);
  });

  it('should return the current token through getToken', () => {
    service = TestBed.inject(AuthTokenService);

    service.setToken(TEST_TOKEN);

    expect(service.getToken()).toBe(TEST_TOKEN);
  });

  it('should remove the token from sessionStorage when clearToken is called', () => {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, TEST_TOKEN);

    service = TestBed.inject(AuthTokenService);
    service.clearToken();

    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('should clear the token signal when clearToken is called', () => {
    service = TestBed.inject(AuthTokenService);

    service.setToken(TEST_TOKEN);
    service.clearToken();

    expect(service.token()).toBeNull();
    expect(service.getToken()).toBeNull();
  });
});