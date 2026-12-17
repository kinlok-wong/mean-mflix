import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../data-access/auth.service';
import { createLoginForm } from './login-page.form';
import { FormFieldValidationDirective } from '../../../../shared/forms/form-field-validation.directive';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink, ReactiveFormsModule, FormFieldValidationDirective],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly loginForm = createLoginForm();

  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly emailValidationMessages = {
    required: 'Please enter your email address.',
    email: 'That email address does not look valid.',
  };

  protected readonly passwordValidationMessages = {
    required: 'Please enter your password.',
    maxlength: 'Password cannot exceed 128 characters.',
    minlength: 'Password must be at least 8 characters long.',
  };

  protected onSubmit(): void {
    this.errorMessage.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    this.authService
      .login(this.loginForm.getRawValue())
      .pipe(
        finalize(() => this.isSubmitting.set(false))
      )
      .subscribe({
        next: () => {
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

          const targetUrl =
            returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
              ? returnUrl
              : '/movies';

          void this.router.navigateByUrl(targetUrl);
        },
        error: (error: unknown) => {
          let message = 'Unable to sign in. Please try again.';

          if (error instanceof HttpErrorResponse) {
            const backendMessage = error.error?.error?.message;

            if (typeof backendMessage === 'string') {
              message = backendMessage;
            }
          }

          this.errorMessage.set(message);
        }
      });
  }
}