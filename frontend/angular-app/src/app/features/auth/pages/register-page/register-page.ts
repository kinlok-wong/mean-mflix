
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../data-access/auth.service';
import { createRegisterForm } from './register-page.form';
import { FormFieldValidationDirective } from '../../../../shared/forms/form-field-validation.directive';

@Component({
  selector: 'app-register-page',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    FormFieldValidationDirective,
  ],
  templateUrl: './register-page.html',
  styleUrl: './register-page.scss',
})
export class RegisterPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly registerForm = createRegisterForm();

  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly displayNameValidationMessages = {
    required: 'Please enter your display name.',
    minlength: 'Display name must contain at least 2 characters.',
    maxlength: 'Display name cannot exceed 100 characters.',
  };

  protected readonly emailValidationMessages = {
    required: 'Please enter your email address.',
    email: 'That email address does not look valid.',
    maxlength: 'Email address cannot exceed 254 characters.',
  };

  protected readonly passwordValidationMessages = {
    required: 'Please enter your password.',
    minlength: 'Password must be at least 12 characters long.',
    maxlength: 'Password cannot exceed 128 characters.',
  };

  protected readonly confirmPasswordValidationMessages = {
    required: 'Please confirm your password.',
  };

  protected onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.errorMessage.set(null);

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    this.authService
      .register(this.registerForm.getRawValue())
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigate(['/login']);
        },
        error: (error: unknown) => {
          let message = 'Unable to create your account. Please try again.';

          if (error instanceof HttpErrorResponse) {
            const backendMessage = error.error?.error?.message;

            if (typeof backendMessage === 'string') {
              message = backendMessage;
            }
          }

          this.errorMessage.set(message);
        },
      });
  }

  protected get confirmPasswordErrors(): Record<string, unknown> | null {
    const control = this.registerForm.controls.confirmPassword;

    if (!control.touched) {
      return null;
    }

    if (control.invalid) {
      return control.errors;
    }

    return this.registerForm.hasError('passwordMismatch')
      ? { passwordMismatch: true }
      : null;
  }
}
