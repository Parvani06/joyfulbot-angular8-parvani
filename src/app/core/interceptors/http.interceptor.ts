import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NotificationService } from '../services/notification.service';
import { AuthTokenService } from '../services/auth-token.service';
import { LoggingService } from '../services/logging.service';

/**
 * HttpInterceptor
 * Adds authentication headers and centralizes HTTP error feedback.
 */
@Injectable()
export class HttpConfigInterceptor implements HttpInterceptor {

  constructor(
    private notificationService: NotificationService,
    private authTokenService: AuthTokenService,
    private loggingService: LoggingService
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.authTokenService.getToken();

    if (token) {
      request = request.clone({
        setHeaders: {
          Authorization: 'Bearer ' + token
        }
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        this.loggingService.error('HTTP request failed.', {
          status: error.status,
          url: error.url,
          message: error.message
        });

        if (error.status === 401) {
          this.notificationService.error('Your session has expired. Please login again.');
        } else if (error.status === 0) {
          this.notificationService.error('API server is not reachable. Start JSON Server and try again.');
        } else {
          this.notificationService.error(error.message || 'Something went wrong while calling the API.');
        }

        return throwError(error);
      })
    );
  }
}
