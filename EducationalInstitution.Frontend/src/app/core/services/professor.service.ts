import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Professor, CreateProfessorDto, UpdateProfessorDto } from '../models/professor.model';
import { ApiResponse } from '../models/common.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProfessorService {
  private apiUrl = `${environment.apiUrl}/api/professors`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<ApiResponse<Professor[]>> {
    return this.http.get<ApiResponse<Professor[]>>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  getById(id: number): Observable<ApiResponse<Professor>> {
    return this.http.get<ApiResponse<Professor>>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  create(professor: CreateProfessorDto): Observable<ApiResponse<Professor>> {
    return this.http.post<ApiResponse<Professor>>(this.apiUrl, professor)
      .pipe(catchError(this.handleError));
  }

  update(id: number, professor: UpdateProfessorDto): Observable<ApiResponse<Professor>> {
    return this.http.put<ApiResponse<Professor>>(`${this.apiUrl}/${id}`, professor)
      .pipe(catchError(this.handleError));
  }

  delete(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('Professor service error:', error);
    return throwError(() => error.error?.message || 'Error en el servicio de profesores');
  }
}
