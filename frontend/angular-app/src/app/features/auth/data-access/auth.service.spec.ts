import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from 'vitest';
import {
  of,
  throwError,
} from 'rxjs';

import { AuthService } from './auth.service';
import { AuthApiService } from './auth-api.service';
import { AuthTokenService } from '../../../core/auth/auth-token.service';
import { AuthStateService } from './auth-state.service';

describe('AuthService', () => {
  let service: AuthService;

  const authApiServiceMock = {
    register: vi.fn(),
    login: vi.fn(),
    getCurrentUser: vi.fn(),
  };

  const authTokenServiceMock = {
    getToken: vi.fn(),
    setToken: vi.fn(),
    clearToken: vi.fn(),
  };

  const authStateServiceMock = {
    user: signal(null),
    isAuthenticated: signal(false),
    setUser: vi.fn(),
    clearUser: vi.fn(),
  };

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
    vi.clearAllMocks();

    authStateServiceMock.user.set(null);
    authStateServiceMock.isAuthenticated.set(false);

    authTokenServiceMock.getToken.mockReturnValue(
      'test-access-token'
    );

    authApiServiceMock.register.mockReturnValue(
      of({ success: true } as never)
    );

    authApiServiceMock.login.mockReturnValue(
      of(authResponse as never)
    );

    authApiServiceMock.getCurrentUser.mockReturnValue(
      of(currentUserResponse as never)
    );

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        {
          provide: AuthApiService,
          useValue: authApiServiceMock,
        },
        {
          provide: AuthTokenService,
          useValue: authTokenServiceMock,
        },
        {
          provide: AuthStateService,
          useValue: authStateServiceMock,
        },
      ],
    });

    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should delegate registration to AuthApiService', () => {
    const response = { success: true };

    authApiServiceMock.register.mockReturnValue(
      of(response as never)
    );

    let result: unknown;

    service.register(registerPayload).subscribe((value) => {
      result = value;
    });

    expect(authApiServiceMock.register).toHaveBeenCalledOnce();
    expect(authApiServiceMock.register).toHaveBeenCalledWith(
      registerPayload
    );
    expect(result).toBe(response);

    expect(authTokenServiceMock.setToken).not.toHaveBeenCalled();
    expect(authStateServiceMock.setUser).not.toHaveBeenCalled();
  });

  it('should save the access token and user after successful login', () => {
    service.login(loginPayload).subscribe();

    expect(authApiServiceMock.login).toHaveBeenCalledWith(
      loginPayload
    );

    expect(authTokenServiceMock.setToken).toHaveBeenCalledWith(
      'test-access-token'
    );

    expect(authStateServiceMock.setUser).toHaveBeenCalledWith(
      authResponse.data.user
    );
  });

  it('should clear the token and user when logging out', () => {
    service.logout();

    expect(authTokenServiceMock.clearToken).toHaveBeenCalledOnce();
    expect(authStateServiceMock.clearUser).toHaveBeenCalledOnce();
  });

  it('should load the current user and update authentication state', () => {
    service.loadCurrentUser().subscribe();

    expect(
      authApiServiceMock.getCurrentUser
    ).toHaveBeenCalledOnce();

    expect(authStateServiceMock.setUser).toHaveBeenCalledWith(
      currentUserResponse.data.user
    );
  });

  it('should not request the current user when no token exists', () => {
    authTokenServiceMock.getToken.mockReturnValue(null);

    let result: unknown = 'not-completed';

    service.restoreSession().subscribe((value) => {
      result = value;
    });

    expect(authTokenServiceMock.getToken).toHaveBeenCalledOnce();
    expect(
      authApiServiceMock.getCurrentUser
    ).not.toHaveBeenCalled();

    expect(result).toBeUndefined();
  });

  it('should restore the user when a valid token exists', () => {
    let result: unknown = 'not-completed';

    service.restoreSession().subscribe((value) => {
      result = value;
    });

    expect(authTokenServiceMock.getToken).toHaveBeenCalledOnce();

    expect(
      authApiServiceMock.getCurrentUser
    ).toHaveBeenCalledOnce();

    expect(authStateServiceMock.setUser).toHaveBeenCalledWith(
      currentUserResponse.data.user
    );

    expect(result).toBeUndefined();
    expect(authTokenServiceMock.clearToken).not.toHaveBeenCalled();
    expect(authStateServiceMock.clearUser).not.toHaveBeenCalled();
  });

  it('should log out when session restoration returns a 401 error', () => {
    authApiServiceMock.getCurrentUser.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: 401 })
      )
    );

    let result: unknown = 'not-completed';

    service.restoreSession().subscribe((value) => {
      result = value;
    });

    expect(authTokenServiceMock.clearToken).toHaveBeenCalledOnce();
    expect(authStateServiceMock.clearUser).toHaveBeenCalledOnce();
    expect(result).toBeUndefined();
  });

  it('should not log out when session restoration returns a non-401 error', () => {
    authApiServiceMock.getCurrentUser.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: 500 })
      )
    );

    let result: unknown = 'not-completed';

    service.restoreSession().subscribe((value) => {
      result = value;
    });

    expect(authTokenServiceMock.clearToken).not.toHaveBeenCalled();
    expect(authStateServiceMock.clearUser).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });
});