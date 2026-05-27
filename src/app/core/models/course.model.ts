/**
 * Course Model
 * Represents a course in the Student Course Management Portal
 */
export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: number; // in hours
  progress?: number;
  category?: string;
  enrolledStudents?: number;
  createdAt?: Date;
  isActive?: boolean;
}

/**
 * Course Enrollment
 * Represents a student's enrollment in a course
 */
export interface CourseEnrollment {
  courseId: string;
  userId: string;
  enrolledAt: Date;
  progress: number; // 0-100
  completed: boolean;
}
