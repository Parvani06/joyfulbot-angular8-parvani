import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

// Services
import { AuthService } from './services/auth.service';
import { ApiService } from './services/api.service';
import { ChatbotEngineService } from './services/chatbot-engine.service';
import { AppStateService } from './state/app-state.service';
import { CourseService } from './services/course.service';
import { EnrollmentService } from './services/enrollment.service';
import { NotificationService } from './services/notification.service';

// Guards
import { AuthGuard } from './guards/auth.guard';
import { UnsavedChangesGuard } from './guards/unsaved-changes.guard';

// Interceptors
import { HttpConfigInterceptor } from './interceptors/http.interceptor';

/**
 * CoreModule
 * Singleton services and core functionality
 * Should only be imported once in AppModule
 */
@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    HttpClientModule
  ],
  providers: [
    AuthService,
    ApiService,
    CourseService,
    EnrollmentService,
    NotificationService,
    ChatbotEngineService,
    AppStateService,
    AuthGuard,
    UnsavedChangesGuard,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpConfigInterceptor,
      multi: true
    }
  ]
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule is already loaded. Import it once in AppModule only.');
    }
  }
}
