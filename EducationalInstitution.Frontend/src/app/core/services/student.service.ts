import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Student, CreateStudentDto, UpdateStudentDto } from '../models/student.model';
import { ApiResponse, PaginatedResponse, PaginationParams, ApiStudentPaginatedResponse } from '../models/common.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private apiUrl = `${environment.apiUrl}/api/Students`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<ApiResponse<Student[]>> {
    return this.http.get<ApiResponse<Student[]>>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  getPaged(params: PaginationParams): Observable<ApiResponse<ApiStudentPaginatedResponse>> {
    const httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('pageSize', params.pageSize.toString());

    return this.http.get<ApiResponse<ApiStudentPaginatedResponse>>(`${this.apiUrl}/paged`, { params: httpParams })
      .pipe(
        tap((response: ApiResponse<ApiStudentPaginatedResponse>) =>
          console.log('Respuesta del servicio:', response)
        ),
        catchError(this.handleError)
      );
  }

  getById(id: number): Observable<ApiResponse<Student>> {
    return this.http.get<ApiResponse<Student>>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(student: CreateStudentDto): Observable<ApiResponse<Student>> {
    return this.http.post<ApiResponse<Student>>(this.apiUrl, student)
      .pipe(catchError(this.handleError));
  }

  update(id: number, student: UpdateStudentDto): Observable<ApiResponse<Student>> {
    return this.http.put<ApiResponse<Student>>(`${this.apiUrl}/${id}`, student)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('Student service error:', error);
    return throwError(() => error.error?.message || 'Error en el servicio de estudiantes');
  }
}
