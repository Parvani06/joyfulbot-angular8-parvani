import { CourseListItem } from './course-list-item.interface';

export interface CoursesViewModel {
  courses: CourseListItem[];
  loading: boolean;
  error: string | null;
}
