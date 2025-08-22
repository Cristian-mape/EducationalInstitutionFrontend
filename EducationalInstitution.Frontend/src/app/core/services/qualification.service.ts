import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Qualification, CreateQualificationDto, UpdateQualificationDto } from '../models/qualification.model';
import { ApiResponse } from '../models/common.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class QualificationService {
  private apiUrl = `${environment.apiUrl}/api/qualifications`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<ApiResponse<Qualification[]>> {
    return this.http.get<ApiResponse<Qualification[]>>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  getById(id: number): Observable<ApiResponse<Qualification>> {
    return this.http.get<ApiResponse<Qualification>>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  getByStudent(studentId: number): Observable<ApiResponse<Qualification[]>> {
    return this.http.get<ApiResponse<Qualification[]>>(`${this.apiUrl}/student/${studentId}`)
      .pipe(catchError(this.handleError));
  }

  getByCourse(courseId: number): Observable<ApiResponse<Qualification[]>> {
    return this.http.get<ApiResponse<Qualification[]>>(`${this.apiUrl}/course/${courseId}`)
      .pipe(catchError(this.handleError));
  }

  create(qualification: CreateQualificationDto): Observable<ApiResponse<Qualification>> {
    return this.http.post<ApiResponse<Qualification>>(this.apiUrl, qualification)
      .pipe(catchError(this.handleError));
  }

  update(id: number, qualification: UpdateQualificationDto): Observable<ApiResponse<Qualification>> {
    return this.http.put<ApiResponse<Qualification>>(`${this.apiUrl}/${id}`, qualification)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('Qualification service error:', error);
    return throwError(() => error.error?.message || 'Error en el servicio de calificaciones');
  }
}
