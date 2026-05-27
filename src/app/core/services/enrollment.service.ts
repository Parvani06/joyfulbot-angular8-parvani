import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { Course } from '../models/course.model';
import { CourseService } from './course.service';
import { EnrollmentDto } from '../models/dto/enrollment.dto';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {

  private readonly baseUrl = environment.apiBaseUrl + '/enrollments';

  constructor(
    private http: HttpClient,
    private courseService: CourseService
  ) { }

  getEnrolledCourses(userId: string): Observable<Course[]> {
    return this.getEnrollmentsForUser(userId).pipe(
      switchMap((enrollments) => {
        if (!enrollments.length) {
          return of([]);
        }

        return this.courseService.getCourses().pipe(
          map((courses) => enrollments
            .map((enrollment) => {
              const course = courses.find((item) => item.id === enrollment.courseId);
              return course ? { ...course, progress: enrollment.progress } : null;
            })
            .filter((course) => !!course) as Course[]
          )
        );
      })
    );
  }

  enrollCourse(userId: string, courseId: string, progress: number): Observable<EnrollmentDto> {
    return this.findEnrollment(userId, courseId).pipe(
      switchMap((existingEnrollment) => {
        if (existingEnrollment) {
          return of(existingEnrollment);
        }

        const enrollment: EnrollmentDto = {
          id: userId + '-' + courseId,
          userId: userId,
          courseId: courseId,
          enrolledAt: new Date().toISOString(),
          progress: progress,
          completed: false
        };

        return this.http.post<EnrollmentDto>(this.baseUrl, enrollment);
      })
    );
  }

  unenrollCourse(userId: string, courseId: string): Observable<void> {
    return this.findEnrollment(userId, courseId).pipe(
      switchMap((existingEnrollment) => {
        if (!existingEnrollment) {
          return of(void 0);
        }

        return this.http.delete<void>(this.baseUrl + '/' + existingEnrollment.id);
      })
    );
  }

  private getEnrollmentsForUser(userId: string): Observable<EnrollmentDto[]> {
    const params = new HttpParams().set('userId', userId);
    return this.http.get<EnrollmentDto[]>(this.baseUrl, { params: params });
  }

  private findEnrollment(userId: string, courseId: string): Observable<EnrollmentDto | null> {
    const params = new HttpParams()
      .set('userId', userId)
      .set('courseId', courseId);

    return this.http.get<EnrollmentDto[]>(this.baseUrl, { params: params }).pipe(
      map((enrollments) => enrollments.length ? enrollments[0] : null)
    );
  }
}
