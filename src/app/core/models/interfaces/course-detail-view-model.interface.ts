import { Course } from '../course.model';

export interface CourseDetailViewModel {
  course: Course | null;
  isEnrolled: boolean;
  progress: number;
  enrollmentMessage: string;
  loading: boolean;
  error: string | null;
}
