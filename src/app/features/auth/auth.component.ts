import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from 'src/app/core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from 'src/app/core/services/notification.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * AuthComponent
 * Handles user authentication (mock login form)
 */
@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent implements OnInit, OnDestroy {

  loginForm: FormGroup;
  loading: boolean = false;
  error: string | null = null;
  private returnUrl: string = '/dashboard';
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder,
    private notificationService: NotificationService
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit() {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';

    // Redirect to dashboard if already logged in
    if (this.authService.isAuthenticated()) {
      this.router.navigateByUrl(this.returnUrl === '/auth' ? '/dashboard' : this.returnUrl);
    }
  }

  /**
   * Handle login form submission
   */
  onLogin(): void {
    this.error = null;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.loginForm.value;

    // Call auth service
    this.authService.login(formValue.email.trim(), formValue.password)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
      (success) => {
        this.loading = false;

        if (success) {
          this.router.navigateByUrl(this.returnUrl === '/auth' ? '/dashboard' : this.returnUrl);
          return;
        }

        this.error = 'Invalid email or password';
        this.notificationService.error(this.error);
      },
      (error) => {
        this.loading = false;
        this.error = 'Invalid email or password';
        this.notificationService.error(this.error);
      }
    );
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!control && control.hasError(errorName) && (control.dirty || control.touched);
  }
}
