import { Injectable } from '@angular/core';
import { BehaviorSubject, forkJoin, Observable, of } from 'rxjs';
import { catchError, map, switchMap, take } from 'rxjs/operators';
import { Course } from '../models/course.model';
import { AuthUser } from '../models/user.model';
import { CourseService } from '../services/course.service';
import { EnrollmentService } from '../services/enrollment.service';
import { NotificationService } from '../services/notification.service';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {

  private readonly USER_STORAGE_KEY = 'joyfulbot_user';
  private readonly COURSES_STORAGE_KEY = 'joyfulbot_courses';
  private readonly ENROLLED_COURSES_STORAGE_KEY = 'joyfulbot_enrolled_courses';

  private readonly initialCourses: Course[] = [
    {
      id: 'course-angular-basics',
      title: 'Angular Basics',
      description: 'Build a strong foundation in components, templates, services, and routing.',
      instructor: 'Sarah Smith',
      duration: 24,
      category: 'frontend',
      enrolledStudents: 1240,
      createdAt: new Date('2026-01-05'),
      isActive: true
    },
    {
      id: 'course-advanced-typescript',
      title: 'Advanced TypeScript',
      description: 'Learn generics, utility types, strict typing, and scalable application patterns.',
      instructor: 'John Davis',
      duration: 30,
      category: 'programming',
      enrolledStudents: 980,
      createdAt: new Date('2026-01-12'),
      isActive: true
    },
    {
      id: 'course-data-structures',
      title: 'Data Structures',
      description: 'Understand arrays, lists, stacks, queues, trees, graphs, and complexity tradeoffs.',
      instructor: 'Anita Rao',
      duration: 36,
      category: 'programming',
      enrolledStudents: 860,
      createdAt: new Date('2026-02-02'),
      isActive: true
    },
    {
      id: 'course-web-architecture',
      title: 'Web Architecture',
      description: 'Explore frontend, backend, APIs, authentication, caching, and deployment boundaries.',
      instructor: 'Mike Johnson',
      duration: 28,
      category: 'architecture',
      enrolledStudents: 710,
      createdAt: new Date('2026-02-18'),
      isActive: true
    },
    {
      id: 'course-system-design-basics',
      title: 'System Design Basics',
      description: 'Practice designing reliable systems with load balancing, storage, queues, and scaling.',
      instructor: 'Emma Wilson',
      duration: 32,
      category: 'design',
      enrolledStudents: 650,
      createdAt: new Date('2026-03-01'),
      isActive: true
    }
  ];

  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  private coursesSubject = new BehaviorSubject<Course[]>(this.initialCourses);
  private enrolledCoursesSubject = new BehaviorSubject<Course[]>([]);

  currentUser$ = this.currentUserSubject.asObservable();
  courses$ = this.coursesSubject.asObservable();
  enrolledCourses$ = this.enrolledCoursesSubject.asObservable();

  constructor(
    private courseService: CourseService,
    private enrollmentService: EnrollmentService,
    private notificationService: NotificationService
  ) { }

  getCoursesSnapshot(): Course[] {
    return this.coursesSubject.value.map((course) => ({ ...course }));
  }

  getEnrolledCoursesSnapshot(): Course[] {
    return this.enrolledCoursesSubject.value.map((course) => ({ ...course }));
  }

  getDashboardData(): Observable<{ courses: Course[]; enrolledCourses: Course[] }> {
    return forkJoin([
      this.courses$.pipe(take(1)),
      this.enrolledCourses$.pipe(take(1))
    ]).pipe(
      map(([courses, enrolledCourses]) => ({
        courses: courses,
        enrolledCourses: enrolledCourses
      }))
    );
  }

  hydrateStateFromStorage(): void {
    const storedUser = this.readFromStorage<AuthUser>(this.USER_STORAGE_KEY);
    const storedCourses = this.readFromStorage<Course[]>(this.COURSES_STORAGE_KEY);
    const courses = this.normalizeCourses(storedCourses);
    const enrolledCourseIds = storedUser ? this.readEnrolledCourseIdsFromStorage() : [];

    this.currentUserSubject.next(storedUser);
    this.coursesSubject.next(courses);
    this.enrolledCoursesSubject.next(this.resolveEnrolledCourses(courses, enrolledCourseIds));
    this.syncToStorage(!storedUser);
    this.loadCoursesFromApi(storedUser);
  }

  setUser(user: AuthUser): void {
    this.currentUserSubject.next(user);
    this.syncToStorage(true);
  }

  logoutUser(): void {
    this.currentUserSubject.next(null);
    this.coursesSubject.next(this.initialCourses);
    this.enrolledCoursesSubject.next([]);
    localStorage.removeItem(this.USER_STORAGE_KEY);
    localStorage.removeItem(this.COURSES_STORAGE_KEY);
  }

  setCourses(courses: Course[]): void {
    this.coursesSubject.next(courses);
    this.enrolledCoursesSubject.next(
      this.enrolledCoursesSubject.value.filter((enrolledCourse) =>
        courses.some((course) => course.id === enrolledCourse.id)
      )
    );
    this.syncToStorage();
  }

  enrollCourse(courseId: string): void {
    const course = this.coursesSubject.value.find((item) => item.id === courseId);
    const alreadyEnrolled = this.enrolledCoursesSubject.value.some((item) => item.id === courseId);

    if (!course || alreadyEnrolled) {
      return;
    }

    const enrolledCourse = {
      ...course,
      progress: this.getInitialProgress(courseId)
    };

    this.enrolledCoursesSubject.next([
      ...this.enrolledCoursesSubject.value,
      enrolledCourse
    ]);
    this.syncToStorage();

    const user = this.currentUserSubject.value;
    if (user) {
      this.enrollmentService.enrollCourse(user.id, courseId, enrolledCourse.progress || 0).subscribe(
        () => this.notificationService.success('Enrolled in ' + course.title + '.'),
        () => this.notificationService.warning('Enrollment was saved locally. API sync will be retried later.')
      );
    }
  }

  unenrollCourse(courseId: string): void {
    const course = this.enrolledCoursesSubject.value.find((item) => item.id === courseId);

    this.enrolledCoursesSubject.next(
      this.enrolledCoursesSubject.value.filter((course) => course.id !== courseId)
    );
    this.syncToStorage();

    const user = this.currentUserSubject.value;
    if (user) {
      this.enrollmentService.unenrollCourse(user.id, courseId).subscribe(
        () => this.notificationService.success('Unenrolled from ' + (course ? course.title : 'course') + '.'),
        () => this.notificationService.warning('Unenrollment was saved locally. API sync will be retried later.')
      );
    }
  }

  private loadCoursesFromApi(user: AuthUser | null): void {
    this.courseService.getCourses().pipe(
      map((courses) => this.normalizeCourses(courses)),
      switchMap((courses) => {
        if (!user) {
          return of({ courses: courses, enrolledCourses: [] as Course[] });
        }

        return this.enrollmentService.getEnrolledCourses(user.id).pipe(
          map((enrolledCourses) => ({
            courses: courses,
            enrolledCourses: enrolledCourses.length
              ? enrolledCourses
              : this.resolveEnrolledCourses(courses, this.readEnrolledCourseIdsFromStorage())
          })),
          catchError(() => {
            this.notificationService.warning('Using saved enrollment data because the API is unavailable.');
            return of({
              courses: courses,
              enrolledCourses: this.resolveEnrolledCourses(courses, this.readEnrolledCourseIdsFromStorage())
            });
          })
        );
      }),
      catchError(() => {
        this.notificationService.warning('Using saved course data because the API is unavailable.');
        return of(null);
      })
    ).subscribe((data) => {
      if (!data) {
        return;
      }

      this.coursesSubject.next(data.courses);
      this.enrolledCoursesSubject.next(data.enrolledCourses);
      this.syncToStorage();
    });
  }

  private syncToStorage(preserveStoredEnrollments: boolean = false): void {
    const user = this.currentUserSubject.value;

    if (user) {
      localStorage.setItem(this.USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(this.USER_STORAGE_KEY);
    }

    localStorage.setItem(this.COURSES_STORAGE_KEY, JSON.stringify(this.coursesSubject.value));
    if (!preserveStoredEnrollments) {
      localStorage.setItem(
        this.ENROLLED_COURSES_STORAGE_KEY,
        JSON.stringify(this.enrolledCoursesSubject.value.map((course) => course.id))
      );
    }
  }

  private normalizeCourses(courses: Course[] | null): Course[] {
    if (!courses || !courses.length) {
      return this.initialCourses;
    }

    return courses.filter((course) => !!course && !!course.id);
  }

  private readEnrolledCourseIdsFromStorage(): string[] {
    const storedValue = this.readFromStorage<unknown[]>(this.ENROLLED_COURSES_STORAGE_KEY);

    if (!storedValue || !Array.isArray(storedValue)) {
      return [];
    }

    return storedValue
      .map((item) => this.readCourseId(item))
      .filter((courseId, index, courseIds): courseId is string =>
        typeof courseId === 'string' && courseIds.indexOf(courseId) === index
      );
  }

  private readCourseId(item: unknown): string | null {
    if (typeof item === 'string') {
      return item;
    }

    if (item && typeof item === 'object' && 'id' in item) {
      const courseId = (item as { id?: unknown }).id;
      return typeof courseId === 'string' ? courseId : null;
    }

    return null;
  }

  private resolveEnrolledCourses(courses: Course[], enrolledCourseIds: string[]): Course[] {
    return enrolledCourseIds
      .map((courseId) => courses.find((course) => course.id === courseId))
      .filter((course): course is Course => !!course)
      .map((course) => ({
        ...course,
        progress: course.progress || this.getInitialProgress(course.id)
      }));
  }

  private readFromStorage<T>(key: string): T | null {
    const storedValue = localStorage.getItem(key);

    if (!storedValue) {
      return null;
    }

    try {
      return JSON.parse(storedValue) as T;
    } catch (error) {
      localStorage.removeItem(key);
      return null;
    }
  }

  private getInitialProgress(courseId: string): number {
    const progressByCourseId: { [key: string]: number } = {
      'course-angular-basics': 35,
      'course-advanced-typescript': 20,
      'course-data-structures': 15,
      'course-web-architecture': 10,
      'course-system-design-basics': 5
    };

    return progressByCourseId[courseId] || 0;
  }
}
