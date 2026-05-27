import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

/**
 * ApiService
 * Thin HTTP wrapper for shared API calls.
 * Feature services own domain-specific endpoints and behavior.
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(this.getUrl(endpoint));
  }

  post<T>(endpoint: string, data: unknown): Observable<T> {
    return this.http.post<T>(this.getUrl(endpoint), data);
  }

  put<T>(endpoint: string, data: unknown): Observable<T> {
    return this.http.put<T>(this.getUrl(endpoint), data);
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(this.getUrl(endpoint));
  }

  private getUrl(endpoint: string): string {
    return endpoint.charAt(0) === '/'
      ? this.baseUrl + endpoint
      : this.baseUrl + '/' + endpoint;
  }
}
