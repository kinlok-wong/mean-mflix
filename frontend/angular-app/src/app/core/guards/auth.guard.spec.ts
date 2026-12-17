import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthService } from '../../features/auth/data-access/auth.service';

describe('authGuard', () => {
  const authServiceMock = {
    isAuthenticated: vi.fn(),
  };

  beforeEach(() => {
    authServiceMock.isAuthenticated.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    });
  });

  it('should allow access when the user is authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as never,
        { url: '/movies' } as never
      )
    );

    expect(result).toBe(true);
  });

  it('should redirect to login when the user is not authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as never,
        { url: '/movies' } as never
      )
    );

    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result as ReturnType<Router['createUrlTree']>))
      .toBe('/login?returnUrl=%2Fmovies');
  });

  it('should preserve the requested URL when redirecting to login', () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      authGuard(
        {} as never,
        { url: '/movies/123' } as never
      )
    );

    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result as ReturnType<Router['createUrlTree']>))
      .toBe('/login?returnUrl=%2Fmovies%2F123');
  });
});