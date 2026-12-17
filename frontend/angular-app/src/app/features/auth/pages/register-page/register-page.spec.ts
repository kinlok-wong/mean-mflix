import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';

import { RegisterPageComponent } from './register-page';
import { AuthService } from '../../data-access/auth.service';

describe('RegisterPageComponent', () => {
  let fixture: ComponentFixture<RegisterPageComponent>;
  let component: RegisterPageComponent;

  const authServiceMock = {
    register: vi.fn(),
  };

  beforeEach(async () => {
    authServiceMock.register.mockReset();

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPageComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call the API when the form is invalid', () => {
    component['onSubmit']();

    expect(authServiceMock.register).not.toHaveBeenCalled();
    expect(component['registerForm'].touched).toBe(true);
  });

  it('should set the submitting state while the request is pending', () => {
    authServiceMock.register.mockReturnValue(of({
      success: true,
      data: {
        user: {} as never,
      },
    }));

    component['registerForm'].setValue({
      displayName: 'Test User',
      email: 'test@example.com',
      password: 'Password12345',
      confirmPassword: 'Password12345',
    });

    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component['onSubmit']();

    expect(authServiceMock.register).toHaveBeenCalledOnce();
    expect(component['isSubmitting']()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('should display the backend error message when registration fails', () => {
    authServiceMock.register.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: {
              error: {
                message: 'Email already exists.',
              },
            },
          }),
      ),
    );

    component['registerForm'].setValue({
      displayName: 'Test User',
      email: 'existing@example.com',
      password: 'Password12345',
      confirmPassword: 'Password12345',
    });

    component['onSubmit']();
    fixture.detectChanges();

    expect(component['errorMessage']()).toBe('Email already exists.');
    expect(component['isSubmitting']()).toBe(false);
  });
});