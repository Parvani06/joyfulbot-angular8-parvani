import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from 'src/app/core/services/auth.service';
import { AuthUser } from 'src/app/core/models/user.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AppStateService } from 'src/app/core/state/app-state.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  currentUser: AuthUser | null = null;
  isAuthenticated: boolean = false;
  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private appStateService: AppStateService
  ) { }

  ngOnInit() {
    this.updateAuthStatus();
    this.appStateService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.currentUser = user;
        this.isAuthenticated = !!user && this.authService.isAuthenticated();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Update authentication status
   */
  updateAuthStatus(): void {
    this.currentUser = this.authService.isAuthenticated()
      ? this.authService.getCurrentUser()
      : null;
    this.isAuthenticated = this.authService.isAuthenticated();
  }

  /**
   * Handle logout
   */
  onLogout(): void {
    this.authService.logout()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateAuthStatus();
      });
  }
}
