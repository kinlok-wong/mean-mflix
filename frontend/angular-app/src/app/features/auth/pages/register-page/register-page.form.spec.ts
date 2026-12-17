
import { describe, it, expect } from 'vitest';
import { createRegisterForm } from './register-page.form';

describe('RegisterPageForm', () => {
  it('should create the form with all required controls', () => {
    const form = createRegisterForm();

    expect(form.controls.displayName).toBeDefined();
    expect(form.controls.email).toBeDefined();
    expect(form.controls.password).toBeDefined();
    expect(form.controls.confirmPassword).toBeDefined();
  });

  it('should reject passwords that do not match', () => {
    const form = createRegisterForm();

    form.controls.password.setValue('Password12345');
    form.controls.confirmPassword.setValue('Different12345');

    expect(form.hasError('passwordMismatch')).toBe(true);
  });

  it('should accept matching passwords', () => {
    const form = createRegisterForm();

    form.controls.password.setValue('Password12345');
    form.controls.confirmPassword.setValue('Password12345');

    expect(form.hasError('passwordMismatch')).toBe(false);
  });

  it('should not report a mismatch when confirmation is empty', () => {
    const form = createRegisterForm();

    form.controls.password.setValue('Password12345');
    form.controls.confirmPassword.setValue('');

    expect(form.hasError('passwordMismatch')).toBe(false);
    expect(form.controls.confirmPassword.hasError('required')).toBe(true);
  });

  it('should reject passwords shorter than 12 characters', () => {
    const form = createRegisterForm();

    form.controls.password.setValue('Short123');

    expect(form.controls.password.hasError('minlength')).toBe(true);
  });
});
