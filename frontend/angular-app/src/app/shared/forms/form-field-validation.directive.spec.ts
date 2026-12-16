import { describe, it, expect, beforeEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators, } from '@angular/forms';
import { FormFieldValidationDirective } from './form-field-validation.directive';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldValidationDirective],
  template: `
    <form>
      <div
        appFormField
        [validationMessages]="validationMessages"
      >
        <input [formControl]="emailControl" />
      </div>
    </form>
  `,
})
class TestHostComponent {
  readonly emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });

  validationMessages: Record<string, string> = {
    required: 'Please enter your email address.',
  };
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldValidationDirective],
  template: `
    <div appFormField>
      <input [formControl]="emailControl" />
    </div>
    <div appFormField>
      <input type="number" [formControl]="ageControl" />
    </div>
    <div appFormField>
      <input type="text" [formControl]="usernameControl" />
    </div>
    <div appFormField>
      <input type="text" [formControl]="customControl" />
    </div>
  `,
})
class DefaultMessageHostComponent {
  readonly emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(5), Validators.minLength(3),],
  });

  readonly ageControl = new FormControl(0, {
    nonNullable: true,
    validators: [Validators.min(18), Validators.max(60)],
  });

  readonly usernameControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.pattern(/^[a-zA-Z0-9]+$/)],
  });

  readonly customControl = new FormControl('', {
    nonNullable: true,
    validators: [
      (control) =>
        control.value === 'valid'
          ? null
          : { customError: true },
    ],
  });
}

describe('FormFieldValidationDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should not display validation errors before the control is touched', () => {
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(component.emailControl.invalid).toBe(true);
    expect(component.emailControl.untouched).toBe(true);

    expect(errorElement.textContent).toBe('');
    expect(input.classList.contains('is-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });

  it('should display validation error when the control is touched', () => {
    component.emailControl.markAsTouched();
    fixture.detectChanges();

    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement.textContent).toContain(
      'Please enter your email address.',
    );
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(input.getAttribute('aria-describedby')).toBe(errorElement.id);
  });

  it('should display custom validation messages', () => {
    component.emailControl.markAsTouched();
    fixture.detectChanges();

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement.textContent).toContain(
      'Please enter your email address.',
    );
  });

  it('should preserve existing aria-describedby IDs', () => {
    const input: HTMLInputElement =
      fixture.nativeElement.querySelector('input');

    input.setAttribute('aria-describedby', 'email-hint');

    component.emailControl.markAsTouched();
    fixture.detectChanges();

    const describedBy = input.getAttribute('aria-describedby');

    expect(describedBy).toContain('email-hint');
    expect(describedBy).toContain(
      fixture.nativeElement.querySelector('.invalid-feedback').id,
    );

    component.emailControl.setValue('valid@example.com');
    fixture.detectChanges();

    expect(input.getAttribute('aria-describedby')).toBe('email-hint');
  });

  it('should remove the generated error element when the host is destroyed', () => {
    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement).not.toBeNull();

    fixture.destroy();

    expect(errorElement.isConnected).toBe(false);
  });
});

describe('FormFieldValidationDirective - default messages', () => {
  let fixture: ComponentFixture<DefaultMessageHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultMessageHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DefaultMessageHostComponent);
    fixture.detectChanges();
  });

  it('should display the default required validation message', () => {
    fixture.componentInstance.emailControl.markAsTouched();
    fixture.detectChanges();

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement.textContent).toContain('This field is required.');
  });

  it('should display the default email validation message', () => {
    fixture.componentInstance.emailControl.setValidators([
      Validators.email,
    ]);

    fixture.componentInstance.emailControl.setValue('invalid-email');
    fixture.componentInstance.emailControl.markAsTouched();

    fixture.detectChanges();

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement.textContent).toContain(
      'Please enter a valid email address.',
    );
  });

  it('should display the default maxlength validation message', () => {
    fixture.componentInstance.emailControl.setValue('toolong');
    fixture.componentInstance.emailControl.markAsTouched();

    fixture.detectChanges();

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement.textContent).toContain(
      'Maximum length is 5 characters.',
    );
  });

  it('should display the default minlength validation message', () => {
    fixture.componentInstance.emailControl.setValue('ab');
    fixture.componentInstance.emailControl.markAsTouched();

    fixture.detectChanges();

    const errorElement: HTMLElement =
      fixture.nativeElement.querySelector('.invalid-feedback');

    expect(errorElement.textContent).toContain(
      'Minimum length is 3 characters.',
    );
  });

  it('should display the default min validation message', () => {
    fixture.componentInstance.ageControl.setValue(16);
    fixture.componentInstance.ageControl.markAsTouched();

    fixture.detectChanges();

    const errorElements: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('.invalid-feedback');

    expect(errorElements[1].textContent).toContain(
      'Minimum value is 18.',
    );
  });

  it('should display the default max validation message', () => {
    fixture.componentInstance.ageControl.setValue(65);
    fixture.componentInstance.ageControl.markAsTouched();

    fixture.detectChanges();

    const errorElements: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('.invalid-feedback');

    expect(errorElements[1].textContent).toContain(
      'Maximum value is 60.',
    );
  }); 

  it('should display the default pattern validation message', () => {
    fixture.componentInstance.usernameControl.setValue('user@123');
    fixture.componentInstance.usernameControl.markAsTouched();

    fixture.detectChanges();

    const errorElements: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('.invalid-feedback');

    expect(errorElements[2].textContent).toContain(
      'Please enter a value in the required format.',
    );
  });

  it('should display the generic fallback message for unsupported validators', () => {
    fixture.componentInstance.customControl.setValue('invalid');
    fixture.componentInstance.customControl.markAsTouched();

    fixture.detectChanges();

    const errorElements: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('.invalid-feedback');

    expect(errorElements[3].textContent).toContain('Invalid value.');
  });

  it('should update validation message when validators change', () => {
    const control = fixture.componentInstance.emailControl;

    control.setValidators([Validators.minLength(5)]);
    control.setValue('abc');
    control.markAsTouched();
    control.updateValueAndValidity();

    fixture.detectChanges();

    const errorElements: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('.invalid-feedback');

    expect(errorElements[0].textContent).toContain(
      'Minimum length is 5 characters.',
    );
  });
});