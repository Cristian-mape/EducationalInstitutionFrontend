import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { AppComponent } from './app';

import { AuthInterceptor } from './core/interceptors/auth.interceptor';
import { ErrorInterceptor } from './core/interceptors/error.interceptor';

import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { LoadingSpinnerComponent } from './shared/components/loading-spinner/loading-spinner.component';
import { PaginationComponent } from './shared/components/pagination/pagination.component';

import { LoginComponent } from './features/auth/login/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { StudentListComponent } from './features/students/student-list/student-list.component';
import { StudentFormComponent } from './features/students/student-form/student-form.component';
import { StudentDetailComponent } from './features/students/student-detail/student-detail.component';
import { ProfessorListComponent } from './features/professors/professor-list/professor-list.component';
import { ProfessorFormComponent } from './features/professors/professor-form/professor-form.component';
import { CourseListComponent } from './features/courses/course-list/course-list.component';
import { CourseFormComponent } from './features/courses/course-form/course-form.component';
import { QualificationListComponent } from './features/qualifications/qualification-list/qualification-list.component';
import { QualificationFormComponent } from './features/qualifications/qualification-form/qualification-form.component';

@NgModule({
  declarations: [
    AppComponent,

    NavbarComponent,
    SidebarComponent,
    LoadingSpinnerComponent,
    PaginationComponent,

    LoginComponent,

    DashboardComponent,

    StudentListComponent,
    StudentFormComponent,
    StudentDetailComponent,

    ProfessorListComponent,
    ProfessorFormComponent,

    CourseListComponent,
    CourseFormComponent,

    QualificationListComponent,
    QualificationFormComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    AppRoutingModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ErrorInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
