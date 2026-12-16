import {
  AfterContentInit,
  OnDestroy,
  ContentChild,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Renderer2,
  Input,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

let nextFormFieldId = 0;

@Directive({
  selector: '[appFormField]',
  standalone: true,
})
export class FormFieldValidationDirective implements AfterContentInit, OnDestroy {
  @ContentChild(NgControl, { descendants: true })
  private formControl?: NgControl;

  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  private errorElement?: HTMLElement;

  @Input() validationMessages: Record<string, string> = {};

  private readonly errorId = `form-field-error-${nextFormFieldId++}`;

  ngAfterContentInit(): void {
    const control = this.formControl?.control;

    if (!control) {
      return;
    }

    this.errorElement = this.renderer.createElement('div');

    this.renderer.addClass(this.errorElement, 'invalid-feedback');
    this.renderer.addClass(this.errorElement, 'd-block');
    this.renderer.setAttribute(this.errorElement, 'role', 'alert');
    this.renderer.setAttribute(this.errorElement, 'id', this.errorId);

    this.renderer.appendChild(
      this.elementRef.nativeElement,
      this.errorElement,
    );

    control.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateValidationMessage(control));

    this.updateValidationMessage(control);
  }

  ngOnDestroy(): void {
    if (this.errorElement) {
      this.renderer.removeChild(
        this.elementRef.nativeElement,
        this.errorElement,
      );
    }
  }

  private updateValidationMessage(control: NgControl['control']): void {
    if (!control || !this.errorElement) {
      return;
    }

    const shouldShowError = control.invalid && control.touched;

    const input = this.elementRef.nativeElement.querySelector(
      'input, select, textarea',
    );

    if (input) {
      if (shouldShowError) {
        const describedBy = input.getAttribute('aria-describedby');

        const describedByIds = describedBy?.split(/\s+/) ?? [];

        if (!describedByIds.includes(this.errorId)) {
          describedByIds.push(this.errorId);
        }

        this.renderer.setAttribute(
          input,
          'aria-describedby',
          describedByIds.join(' '),
        );
        this.renderer.addClass(input, 'is-invalid');
      } else {
        const describedBy = input.getAttribute('aria-describedby');

        const describedByIds = describedBy
          ?.split(/\s+/)
          .filter((id: string) => id && id !== this.errorId) ?? [];

        if (describedByIds.length > 0) {
          this.renderer.setAttribute(
            input,
            'aria-describedby',
            describedByIds.join(' '),
          );
        } else {
          this.renderer.removeAttribute(input, 'aria-describedby');
        }

        this.renderer.removeClass(input, 'is-invalid');
        this.renderer.removeClass(input, 'is-invalid');
      }
    }

    if (!shouldShowError) {
      this.renderer.setProperty(this.errorElement, 'textContent', '');
      return;
    }

    const errors = control.errors;

    if (!errors) {
      return;
    }

    let message = '';

    if (errors['required']) {
      message = this.validationMessages['required'] ?? 'This field is required.';
    } else if (errors['email']) {
      message = this.validationMessages['email'] ?? 'Please enter a valid email address.';
    } else if (errors['maxlength']) {
      message =
        this.validationMessages['maxlength'] ??
        `Maximum length is ${errors['maxlength'].requiredLength} characters.`;
    } else if (errors['minlength']) {
      message =
        this.validationMessages['minlength'] ??
        `Minimum length is ${errors['minlength'].requiredLength} characters.`;
    } else if (errors['max']) {
      message =
        this.validationMessages['max'] ??
        `Maximum value is ${errors['max'].max}.`;
    } else if (errors['min']) {
      message =
        this.validationMessages['min'] ??
        `Minimum value is ${errors['min'].min}.`;
    } else if (errors['pattern']) {
      message =
        this.validationMessages['pattern'] ??
        'Please enter a value in the required format.';
    }

    if (!message) {
      message = 'Invalid value.';
    }

    this.renderer.setProperty(this.errorElement, 'textContent', message);
  }
}