import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, combineLatest, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { CourseService } from 'src/app/core/services/course.service';
import { AppStateService } from 'src/app/core/state/app-state.service';
import { CourseDetailViewModel } from 'src/app/core/models/interfaces/course-detail-view-model.interface';

@Component({
  selector: 'app-course-detail',
  templateUrl: './course-detail.component.html',
  styleUrls: ['./course-detail.component.css']
})
export class CourseDetailComponent implements OnInit {

  viewModel$: Observable<CourseDetailViewModel>;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService,
    private appStateService: AppStateService
  ) { }

  ngOnInit() {
    this.viewModel$ = this.route.paramMap.pipe(
      switchMap((params) => {
        const courseId = params.get('id') || '';

        const course$ = this.courseService.getCourseById(courseId).pipe(
          catchError(() => {
            const fallbackCourse = this.appStateService.getCoursesSnapshot()
              .find((course) => course.id === courseId);
            return of(fallbackCourse || null);
          })
        );

        return combineLatest(
          course$,
          this.appStateService.enrolledCourses$
        ).pipe(
          map(([course, enrolledCourses]) => {
            if (!course) {
              return {
                course: null,
                isEnrolled: false,
                progress: 0,
                enrollmentMessage: '',
                loading: false,
                error: 'Course details could not be found.'
              };
            }

            const enrolledCourse = enrolledCourses.find((item) => item.id === course.id);
            const isEnrolled = !!enrolledCourse;

            return {
              course: course,
              isEnrolled: isEnrolled,
              progress: enrolledCourse && enrolledCourse.progress ? enrolledCourse.progress : 0,
              enrollmentMessage: isEnrolled ? 'You are enrolled in this course.' : 'You are not enrolled yet.',
              loading: false,
              error: null
            };
          }),
          startWith({
            course: null,
            isEnrolled: false,
            progress: 0,
            enrollmentMessage: '',
            loading: true,
            error: null
          })
        );
      })
    );
  }

  enrollCourse(courseId: string): void {
    this.appStateService.enrollCourse(courseId);
  }

  unenrollCourse(courseId: string): void {
    this.appStateService.unenrollCourse(courseId);
  }

  backToCourses(): void {
    this.router.navigate(['/courses']);
  }
}
