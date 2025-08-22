import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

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

import { UserRole } from './core/models/user.model';

const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  { path: 'auth/login', component: LoginComponent },

  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },

  {
    path: 'students',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.Admin, UserRole.Coordinator, UserRole.Professor] },
    children: [
      { path: '', component: StudentListComponent },
      {
        path: 'create',
        component: StudentFormComponent,
        canActivate: [RoleGuard],
        data: { roles: [UserRole.Admin, UserRole.Coordinator] }
      },
      {
        path: 'edit/:id',
        component: StudentFormComponent,
        canActivate: [RoleGuard],
        data: { roles: [UserRole.Admin, UserRole.Coordinator] }
      },
      { path: 'detail/:id', component: StudentDetailComponent }
    ]
  },

  {
    path: 'professors',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.Admin, UserRole.Coordinator] },
    children: [
      { path: '', component: ProfessorListComponent },
      { path: 'create', component: ProfessorFormComponent },
      { path: 'edit/:id', component: ProfessorFormComponent }
    ]
  },

  {
    path: 'courses',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.Admin, UserRole.Coordinator, UserRole.Professor] },
    children: [
      { path: '', component: CourseListComponent },
      {
        path: 'create',
        component: CourseFormComponent,
        canActivate: [RoleGuard],
        data: { roles: [UserRole.Admin, UserRole.Coordinator] }
      },
      {
        path: 'edit/:id',
        component: CourseFormComponent,
        canActivate: [RoleGuard],
        data: { roles: [UserRole.Admin, UserRole.Coordinator] }
      }
    ]
  },

  {
    path: 'qualifications',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: [UserRole.Admin, UserRole.Coordinator, UserRole.Professor] },
    children: [
      { path: '', component: QualificationListComponent },
      { path: 'create', component: QualificationFormComponent },
      { path: 'edit/:id', component: QualificationFormComponent }
    ]
  },

  { path: '**', redirectTo: '/dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    enableTracing: false,
    scrollPositionRestoration: 'top'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
