import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { User, LoginRequest, LoginResponse, UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/api/Auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private tokenKey = 'educational_token';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setCurrentUser(response.data);
            this.storeUserData(response.data);
          }
        }),
        catchError(this.handleError)
      );
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {})
      .pipe(
        tap(() => {
          this.clearUserData();
          this.router.navigate(['/auth/login']);
        }),
        catchError(() => {
          this.clearUserData();
          this.router.navigate(['/auth/login']);
          return throwError(() => 'Logout failed');
        })
      );
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData)
      .pipe(catchError(this.handleError));
  }

  refreshToken(): Observable<LoginResponse> {
    const currentUser = this.getCurrentUser();
    if (!currentUser?.refreshToken) {
      return throwError(() => 'No refresh token available');
    }

    return this.http.post<LoginResponse>(`${this.apiUrl}/refresh`, {
      refreshToken: currentUser.refreshToken
    }).pipe(
      tap(response => {
        if (response.success && response.data) {
          this.setCurrentUser(response.data);
          this.storeUserData(response.data);
        }
      }),
      catchError(this.handleError)
    );
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    const user = this.getCurrentUser();
    if (!user?.token) return false;

    // Check if token is expired
    const tokenExpiration = new Date(user.tokenExpiration);
    return tokenExpiration > new Date();
  }

  hasRole(requiredRoles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    return user ? requiredRoles.includes(user.role) : false;
  }

  canManageStudents(): boolean {
    return this.hasRole([UserRole.Admin, UserRole.Coordinator]);
  }

  canManageProfessors(): boolean {
    return this.hasRole([UserRole.Admin, UserRole.Coordinator]);
  }

  canManageCourses(): boolean {
    return this.hasRole([UserRole.Admin, UserRole.Coordinator]);
  }

  canManageQualifications(): boolean {
    return this.hasRole([UserRole.Admin, UserRole.Coordinator, UserRole.Professor]);
  }

  canDelete(): boolean {
    return this.hasRole([UserRole.Admin]);
  }

  private setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
  }

  private storeUserData(user: User): void {
    localStorage.setItem(this.tokenKey, JSON.stringify(user));
  }

  private loadUserFromStorage(): void {
    const userData = localStorage.getItem(this.tokenKey);
    if (userData) {
      try {
        const user: User = JSON.parse(userData);
        if (this.isTokenValid(user)) {
          this.setCurrentUser(user);
        } else {
          this.clearUserData();
        }
      } catch (error) {
        this.clearUserData();
      }
    }
  }

  private isTokenValid(user: User): boolean {
    if (!user?.token || !user?.tokenExpiration) return false;
    const tokenExpiration = new Date(user.tokenExpiration);
    return tokenExpiration > new Date();
  }

  private clearUserData(): void {
    localStorage.removeItem(this.tokenKey);
    this.currentUserSubject.next(null);
  }

  private handleError(error: any): Observable<never> {
    console.error('Auth service error:', error);
    let errorMessage = 'An error occurred';

    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return throwError(() => errorMessage);
  }
}
