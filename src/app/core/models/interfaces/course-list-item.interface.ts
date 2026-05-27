import { Course } from '../course.model';

export interface CourseListItem extends Course {
  isEnrolled: boolean;
}
