import { Course } from '../course.model';

export interface DashboardViewModel {
  enrolledCourses: Course[];
  totalCourses: number;
  enrolledCount: number;
  loading: boolean;
  error: string | null;
}
