import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthUser } from '../models/user.model';
import { Router } from '@angular/router';
import { AppStateService } from '../state/app-state.service';
import { NotificationService } from './notification.service';
import { AuthTokenService } from './auth-token.service';
import { ApiUserDto } from '../models/dto/api-user.dto';
import { environment } from 'src/environments/environment';

/**
 * AuthService
 * Handles authentication with localStorage persistence
 * Uses JSON Server in development and local fallback for assignment resilience.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly STORAGE_KEY = 'joyfulbot_user';
  private readonly COURSES_STORAGE_KEY = 'joyfulbot_courses';
  private readonly usersApiUrl = environment.apiBaseUrl + '/users';
  private readonly VALID_EMAIL = 'student@joyful.com';
  private readonly VALID_PASSWORD = '123456';
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private router: Router,
    private appStateService: AppStateService,
    private http: HttpClient,
    private notificationService: NotificationService,
    private authTokenService: AuthTokenService
  ) {
    const user = this.getStoredUser();
    this.currentUserSubject.next(user);

    if (user) {
      this.appStateService.setUser(user);
    }
  }

  isAuthenticated(): boolean {
    return this.authTokenService.hasToken() && this.getCurrentUser() !== null;
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): Observable<boolean> {
    const params = new HttpParams()
      .set('email', email)
      .set('password', password);

    return this.http.get<ApiUserDto[]>(this.usersApiUrl, { params: params }).pipe(
      map((users) => {
        if (!users.length) {
          return false;
        }

        this.startSession(this.toAuthUser(users[0]));
        this.notificationService.success('Login successful.');
        return true;
      }),
      catchError(() => this.loginWithLocalFallback(email, password))
    );
  }

  logout(): Observable<void> {
    localStorage.removeItem(this.STORAGE_KEY);
    this.authTokenService.clearToken();
    localStorage.removeItem(this.COURSES_STORAGE_KEY);
    this.currentUserSubject.next(null);
    this.appStateService.logoutUser();
    this.router.navigate(['/auth']);
    return of(void 0);
  }

  register(email: string, password: string, name: string): Observable<AuthUser> {
    const userPayload: ApiUserDto = {
      id: 'user-' + Date.now(),
      name: name,
      email: email,
      password: password,
      role: 'student',
      createdAt: new Date().toISOString(),
      isActive: true
    };

    return this.http.post<ApiUserDto>(this.usersApiUrl, userPayload).pipe(
      map((createdUser) => {
        const authUser = this.toAuthUser(createdUser);
        this.startSession(authUser);
        this.notificationService.success('Registration successful.');
        return authUser;
      }),
      catchError(() => {
        const fallbackUser = this.toAuthUser(userPayload);
        this.startSession(fallbackUser);
        this.notificationService.warning('Registration saved locally because the API is unavailable.');
        return of(fallbackUser);
      })
    );
  }

  refreshToken(): Observable<AuthUser> {
    const user = this.getCurrentUser();
    if (!user) {
      return of({} as AuthUser);
    }

    const refreshedUser: AuthUser = {
      ...user,
      token: 'mock-jwt-token-' + Date.now(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(refreshedUser));
    this.authTokenService.setToken(refreshedUser.token);
    this.currentUserSubject.next(refreshedUser);
    this.appStateService.setUser(refreshedUser);
    return of(refreshedUser);
  }

  private loginWithLocalFallback(email: string, password: string): Observable<boolean> {
    if (email !== this.VALID_EMAIL || password !== this.VALID_PASSWORD) {
      return of(false);
    }

    const mockUser = this.toAuthUser({
      id: '1',
      name: 'Joyful Student',
      email: email,
      role: 'student',
      createdAt: new Date().toISOString(),
      isActive: true
    });

    this.startSession(mockUser);
    this.notificationService.success('Login successful.');
    return of(true);
  }

  private startSession(user: AuthUser): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this.authTokenService.setToken(user.token);
    this.currentUserSubject.next(user);
    this.appStateService.setUser(user);
    this.appStateService.hydrateStateFromStorage();
  }

  private toAuthUser(user: ApiUserDto): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'student',
      token: user.token || 'mock-jwt-token-' + Date.now(),
      createdAt: user.createdAt ? new Date(user.createdAt) : new Date(),
      isActive: user.isActive !== false,
      expiresAt: user.expiresAt ? new Date(user.expiresAt) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };
  }

  private getStoredUser(): AuthUser | null {
    if (!this.authTokenService.hasToken()) {
      localStorage.removeItem(this.STORAGE_KEY);
      return null;
    }

    const stored = localStorage.getItem(this.STORAGE_KEY);

    if (!stored) {
      return null;
    }

    try {
      return JSON.parse(stored) as AuthUser;
    } catch (error) {
      localStorage.removeItem(this.STORAGE_KEY);
      this.authTokenService.clearToken();
      return null;
    }
  }
}
