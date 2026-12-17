import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { guestGuard } from './guest.guard';
import { AuthService } from '../../features/auth/data-access/auth.service';

describe('guestGuard', () => {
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

  it('should allow access when the user is not authenticated', () => {
    authServiceMock.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as never, { url: '/login' } as never)
    );

    expect(result).toBe(true);
  });

  it('should redirect authenticated users to movies', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as never, { url: '/login' } as never)
    );

    const router = TestBed.inject(Router);

    expect(
      router.serializeUrl(result as ReturnType<Router['createUrlTree']>)
    ).toBe('/movies');
  });

  it('should redirect authenticated users from register to movies', () => {
    authServiceMock.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as never, { url: '/register' } as never)
    );

    const router = TestBed.inject(Router);

    expect(
      router.serializeUrl(result as ReturnType<Router['createUrlTree']>)
    ).toBe('/movies');
  });
});