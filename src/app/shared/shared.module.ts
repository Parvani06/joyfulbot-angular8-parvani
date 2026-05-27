import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// Components
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';
import { NotificationToastComponent } from './components/notification-toast/notification-toast.component';
import { CourseCardComponent } from './components/course-card/course-card.component';
import { TruncatePipe } from './pipes/truncate.pipe';
import { HighlightDirective } from './directives/highlight.directive';

/**
 * SharedModule
 * Reusable components, pipes, and directives
 * Import in feature modules that need shared functionality
 */
@NgModule({
  declarations: [
    LoadingSpinnerComponent,
    NotificationToastComponent,
    CourseCardComponent,
    TruncatePipe,
    HighlightDirective
  ],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [
    CommonModule,
    RouterModule,
    LoadingSpinnerComponent,
    NotificationToastComponent,
    CourseCardComponent,
    TruncatePipe,
    HighlightDirective
  ]
})
export class SharedModule { }
