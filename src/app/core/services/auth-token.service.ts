import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthTokenService {

  private readonly TOKEN_STORAGE_KEY = 'auth_token';

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_STORAGE_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_STORAGE_KEY, token);
  }

  clearToken(): void {
    localStorage.removeItem(this.TOKEN_STORAGE_KEY);
  }

  hasToken(): boolean {
    return !!this.getToken();
  }
}
