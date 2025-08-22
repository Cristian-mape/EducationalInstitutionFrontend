import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { AuthService } from '../../../core/services/auth.service';
import { Course } from '../../../core/models/course.model';

@Component({
  selector: 'app-course-list',
  templateUrl: './course-list.component.html',
  styleUrls: ['./course-list.component.css']
})
export class CourseListComponent implements OnInit {
  courses: Course[] = [];
  filteredCourses: Course[] = [];
  loading = false;
  error = '';
  searchTerm = '';
  sortField = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private courseService: CourseService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.error = '';

    this.courseService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.courses = response.data;
          this.applyFilters();
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar cursos';
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.courses];

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(course =>
        course.name.toLowerCase().includes(term) ||
        course.courseCode.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        course.professor?.firstName.toLowerCase().includes(term) ||
        course.professor?.lastName.toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => {
      let valueA: any = a[this.sortField as keyof Course];
      let valueB: any = b[this.sortField as keyof Course];

      if (typeof valueA === 'string') {
        valueA = valueA.toLowerCase();
        valueB = valueB.toLowerCase();
      }

      if (valueA < valueB) {
        return this.sortDirection === 'asc' ? -1 : 1;
      }
      if (valueA > valueB) {
        return this.sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });

    this.filteredCourses = filtered;
  }

  onSort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  onAddCourse(): void {
    this.router.navigate(['/courses/create']);
  }

  onEditCourse(course: Course): void {
    this.router.navigate(['/courses/edit', course.id]);
  }

  onDeleteCourse(course: Course): void {
    if (!this.authService.canDelete()) {
      alert('No tienes permisos para eliminar cursos');
      return;
    }

    const confirmMessage = `¿Estás seguro de que deseas eliminar el curso ${course.name}?`;

    if (confirm(confirmMessage)) {
      this.courseService.delete(course.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadCourses();
            alert('Curso eliminado exitosamente');
          }
        },
        error: (error) => {
          alert(error || 'Error al eliminar curso');
        }
      });
    }
  }

  canManage(): boolean {
    return this.authService.canManageCourses();
  }

  canDelete(): boolean {
    return this.authService.canDelete();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) {
      return 'bi-arrow-down-up';
    }
    return this.sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down';
  }

  getProfessorName(course: Course): string {
    if (course.professor) {
      return `${course.professor.firstName} ${course.professor.lastName}`;
    }
    return 'Sin asignar';
  }
}
