import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppNotification, NotificationType } from '../models/interfaces/notification.interface';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private notificationsSubject = new BehaviorSubject<AppNotification[]>([]);
  notifications$: Observable<AppNotification[]> = this.notificationsSubject.asObservable();

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  warning(message: string): void {
    this.show('warning', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    this.notificationsSubject.next(
      this.notificationsSubject.value.filter((notification) => notification.id !== id)
    );
  }

  private show(type: NotificationType, message: string): void {
    const notification: AppNotification = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      type: type,
      message: message
    };

    this.notificationsSubject.next([
      ...this.notificationsSubject.value,
      notification
    ]);

    setTimeout(() => this.dismiss(notification.id), 4000);
  }
}
