import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';
import { of } from 'rxjs';
import { AppStateService } from 'src/app/core/state/app-state.service';
import { DashboardViewModel } from 'src/app/core/models/interfaces/dashboard-view-model.interface';

/**
 * DashboardComponent
 * Displays enrolled courses from AppStateService.
 */
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  viewModel$: Observable<DashboardViewModel>;

  constructor(private appStateService: AppStateService) { }

  ngOnInit() {
    this.viewModel$ = this.appStateService.getDashboardData().pipe(
      map((data) => ({
        enrolledCourses: data.enrolledCourses,
        totalCourses: data.courses.length,
        enrolledCount: data.enrolledCourses.length,
        loading: false,
        error: null
      })),
      catchError(() => of({
        enrolledCourses: [],
        totalCourses: 0,
        enrolledCount: 0,
        loading: false,
        error: 'Dashboard data could not be loaded. Please try again.'
      })),
      startWith({
        enrolledCourses: [],
        totalCourses: 0,
        enrolledCount: 0,
        loading: true,
        error: null
      })
    );
  }
}
