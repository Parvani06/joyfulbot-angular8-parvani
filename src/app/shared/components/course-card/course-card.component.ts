import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Course } from 'src/app/core/models/course.model';

@Component({
  selector: 'app-course-card',
  templateUrl: './course-card.component.html',
  styleUrls: ['./course-card.component.css']
})
export class CourseCardComponent {

  @Input() course: Course;
  @Input() isEnrolled: boolean = false;
  @Output() enroll = new EventEmitter<string>();
  @Output() unenroll = new EventEmitter<string>();
  @Output() viewDetails = new EventEmitter<string>();

  onEnroll(): void {
    if (this.course) {
      this.enroll.emit(this.course.id);
    }
  }

  onUnenroll(): void {
    if (this.course) {
      this.unenroll.emit(this.course.id);
    }
  }

  onViewDetails(): void {
    if (this.course) {
      this.viewDetails.emit(this.course.id);
    }
  }
}
