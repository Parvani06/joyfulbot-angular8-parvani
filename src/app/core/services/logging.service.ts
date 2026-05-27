import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LoggingService {

  info(message: string, context?: unknown): void {
    LoggingService.info(message, context);
  }

  warn(message: string, context?: unknown): void {
    LoggingService.warn(message, context);
  }

  error(message: string, context?: unknown): void {
    LoggingService.error(message, context);
  }

  static info(message: string, context?: unknown): void {
    if (environment.enableLogging) {
      console.info(message, context || '');
    }
  }

  static warn(message: string, context?: unknown): void {
    if (environment.enableLogging) {
      console.warn(message, context || '');
    }
  }

  static error(message: string, context?: unknown): void {
    if (environment.enableLogging) {
      console.error(message, context || '');
    }
  }
}
