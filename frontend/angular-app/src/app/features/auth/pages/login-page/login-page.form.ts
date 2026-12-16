import {
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

export interface LoginFormControls {
  email: FormControl<string>;
  password: FormControl<string>;
}

export function createLoginForm(): FormGroup<LoginFormControls> {
  return new FormGroup<LoginFormControls>({
    email: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.email,
        Validators.maxLength(254),
      ],
    }),

    password: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(128),
      ],
    }),
  });
}