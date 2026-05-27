import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Course } from '../models/course.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  private readonly baseUrl = environment.apiBaseUrl + '/courses';

  constructor(private http: HttpClient) { }

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(this.baseUrl);
  }

  getCourseById(courseId: string): Observable<Course> {
    return this.http.get<Course>(this.baseUrl + '/' + courseId);
  }

  searchCourses(searchTerm: string): Observable<Course[]> {
    const params = searchTerm
      ? new HttpParams().set('q', searchTerm)
      : new HttpParams();

    return this.http.get<Course[]>(this.baseUrl, { params: params });
  }
}
