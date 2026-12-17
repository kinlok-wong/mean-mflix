import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';

import { LoginPageComponent } from './login-page';
import { AuthService } from '../../data-access/auth.service';

describe('LoginPageComponent', () => {
  let fixture: ComponentFixture<LoginPageComponent>;
  let component: LoginPageComponent;

  const authServiceMock = {
    login: vi.fn(),
  };

  beforeEach(async () => {
    authServiceMock.login.mockReset();

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: vi.fn(),
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPageComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should redirect to the requested URL after successful login', () => {
  authServiceMock.login.mockReturnValue(
    of({
      success: true,
      data: {
        accessToken: 'test-token',
        user: {} as never,
      },
    }),
  );

  const route = TestBed.inject(ActivatedRoute);
    vi.mocked(route.snapshot.queryParamMap.get).mockReturnValue('/movies/123');

    component['loginForm'].setValue({
        email: 'test@example.com',
        password: 'Password12345',
    });

    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    component['onSubmit']();

    expect(authServiceMock.login).toHaveBeenCalledOnce();
    expect(navigateSpy).toHaveBeenCalledWith('/movies/123');
  });

  it('should redirect to movies when no returnUrl is provided', () => {
    authServiceMock.login.mockReturnValue(
        of({
        success: true,
        data: {
            accessToken: 'test-token',
            user: {} as never,
        },
        }),
    );

    component['loginForm'].setValue({
        email: 'test@example.com',
        password: 'Password12345',
    });

    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    component['onSubmit']();

    expect(navigateSpy).toHaveBeenCalledWith('/movies');
  });

  it('should redirect to movies when returnUrl is an external URL', () => {
    authServiceMock.login.mockReturnValue(
        of({
        success: true,
        data: {
            accessToken: 'test-token',
            user: {} as never,
        },
        }),
    );

    const route = TestBed.inject(ActivatedRoute);
    vi.mocked(route.snapshot.queryParamMap.get).mockReturnValue(
        'https://example.com',
    );

    component['loginForm'].setValue({
        email: 'test@example.com',
        password: 'Password12345',
    });

    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    component['onSubmit']();

    expect(navigateSpy).toHaveBeenCalledWith('/movies');
    });
});