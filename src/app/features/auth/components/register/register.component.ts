import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/core/services/auth.service';
import { CanComponentDeactivate } from 'src/app/core/models/interfaces/can-component-deactivate.interface';
import { passwordMatchValidator } from 'src/app/core/validators/password-match.validator';
import { NotificationService } from 'src/app/core/services/notification.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['../../auth.component.css']
})
export class RegisterComponent implements CanComponentDeactivate, OnDestroy {

  registerForm: FormGroup;
  loading: boolean = false;
  error: string | null = null;
  private submitted: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.registerForm = this.formBuilder.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: passwordMatchValidator() });
  }

  onRegister(): void {
    this.error = null;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.registerForm.value;

    this.authService.register(formValue.email.trim(), formValue.password, formValue.fullName.trim())
      .pipe(takeUntil(this.destroy$))
      .subscribe(
      () => {
        this.loading = false;
        this.submitted = true;
        this.router.navigate(['/dashboard']);
      },
      () => {
        this.loading = false;
        this.error = 'Registration failed. Please try again.';
        this.notificationService.error(this.error);
      }
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.registerForm.get(controlName);
    return !!control && control.hasError(errorName) && (control.dirty || control.touched);
  }

  showPasswordMismatch(): boolean {
    const confirmPassword = this.registerForm.get('confirmPassword');
    return this.registerForm.hasError('passwordMismatch') &&
      !!confirmPassword &&
      (confirmPassword.dirty || confirmPassword.touched);
  }

  canDeactivate(): boolean {
    if (this.submitted || !this.registerForm.dirty) {
      return true;
    }

    return window.confirm('You have unsaved registration changes. Leave this page?');
  }
}
