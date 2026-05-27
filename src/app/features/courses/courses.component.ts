import { Component, OnDestroy, OnInit } from '@angular/core';
import { AppStateService } from 'src/app/core/state/app-state.service';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, shareReplay, startWith, takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { CoursesViewModel } from 'src/app/core/models/interfaces/courses-view-model.interface';

/**
 * CoursesComponent
 * Displays available courses and enrollment state from AppStateService.
 */
@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css']
})
export class CoursesComponent implements OnInit, OnDestroy {

  selectedCategory: string = 'all';
  categories: string[] = ['all', 'frontend', 'programming', 'architecture', 'design'];
  searchTerm: string = '';
  viewModel$: Observable<CoursesViewModel>;
  private selectedCategorySubject = new BehaviorSubject<string>(this.selectedCategory);
  private searchTermSubject = new BehaviorSubject<string>('');
  private destroy$ = new Subject<void>();

  constructor(
    private appStateService: AppStateService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.searchTerm = this.route.snapshot.queryParamMap.get('search') || '';
    this.searchTermSubject.next(this.searchTerm);
    const debouncedSearch$ = this.searchTermSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: true })
    );

    debouncedSearch$
      .pipe(takeUntil(this.destroy$))
      .subscribe((searchTerm) => this.syncSearchQueryParam(searchTerm));

    this.viewModel$ = combineLatest(
      this.appStateService.courses$,
      this.appStateService.enrolledCourses$,
      this.selectedCategorySubject,
      debouncedSearch$
    ).pipe(
      map(([courses, enrolledCourses, selectedCategory, searchTerm]) => {
        const enrolledIds = enrolledCourses.map((course) => course.id);
        const normalizedSearch = searchTerm.trim().toLowerCase();
        const categoryFilteredCourses = selectedCategory === 'all'
          ? courses
          : courses.filter((course) => course.category === selectedCategory);
        const filteredCourses = normalizedSearch
          ? categoryFilteredCourses.filter((course) =>
            course.title.toLowerCase().indexOf(normalizedSearch) > -1 ||
            course.description.toLowerCase().indexOf(normalizedSearch) > -1 ||
            course.instructor.toLowerCase().indexOf(normalizedSearch) > -1 ||
            (course.category || '').toLowerCase().indexOf(normalizedSearch) > -1
          )
          : categoryFilteredCourses;

        return {
          courses: filteredCourses.map((course) => ({
            ...course,
            isEnrolled: enrolledIds.indexOf(course.id) > -1
          })),
          loading: false,
          error: null
        };
      }),
      catchError(() => of({
        courses: [],
        loading: false,
        error: 'Courses could not be loaded. Please try again.'
      })),
      startWith({
        courses: [],
        loading: true,
        error: null
      })
    );
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.selectedCategorySubject.next(category);
  }

  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.searchTermSubject.next(searchTerm);
  }

  viewCourseDetails(courseId: string): void {
    this.router.navigate(['/courses', courseId]);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.selectedCategorySubject.complete();
    this.searchTermSubject.complete();
  }

  private syncSearchQueryParam(searchTerm: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: searchTerm || null },
      queryParamsHandling: 'merge'
    });
  }

  enrollCourse(courseId: string): void {
    this.appStateService.enrollCourse(courseId);
  }

  unenrollCourse(courseId: string): void {
    this.appStateService.unenrollCourse(courseId);
  }
}
