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

  readonly validationMessages: Record<string, string> = {};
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

    expect(errorElement.textContent).toContain('This field is required.');
    expect(input.classList.contains('is-invalid')).toBe(true);
    expect(input.getAttribute('aria-describedby')).toBe(errorElement.id);
  });
});