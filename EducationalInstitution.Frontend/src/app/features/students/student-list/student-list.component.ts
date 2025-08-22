import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { AuthService } from '../../../core/services/auth.service';
import { Student } from '../../../core/models/student.model';
import { PaginationParams } from '../../../core/models/common.model';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.css']
})
export class StudentListComponent implements OnInit {
  students: Student[] = [];
  filteredStudents: Student[] = [];
  loading = false;
  error = '';

  // Paginación
  currentPage = 1;
  pageSize = 10;
  totalStudents = 0;
  totalPages = 0;

  // Buscar y filtrar
  searchTerm = '';
  sortField = 'firstName';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private studentService: StudentService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.loading = true;
    this.error = '';

    const params: PaginationParams = {
      page: this.currentPage,
      pageSize: this.pageSize
    };

    this.studentService.getPaged(params).subscribe({
      next: (response) => {
        if (response && response.success && response.data) {
          const apiData = response.data;

          if (apiData.students && Array.isArray(apiData.students)) {

            this.students = apiData.students;
            this.totalStudents = apiData.totalCount;
            this.totalPages = apiData.totalPages;
            this.currentPage = apiData.page;

            this.applyFilters();
          } else {
            this.error = 'Estructura de datos incorrecta';
            this.students = [];
            this.filteredStudents = [];
          }
        } else {
          this.error = response?.message || 'Error al cargar estudiantes';
          this.students = [];
          this.filteredStudents = [];
        }

        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar estudiantes';
        this.students = [];
        this.filteredStudents = [];
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  applyFilters(): void {
    // Verificar que students sea un array
    if (!Array.isArray(this.students)) {
      this.filteredStudents = [];
      return;
    }

    let filtered = [...this.students];

    // Aplicar filtro de búsqueda
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(student => {
        if (!student) return false;

        const firstName = student.firstName || '';
        const lastName = student.lastName || '';
        const email = student.email || '';
        const studentCode = student.studentCode || '';

        return firstName.toLowerCase().includes(term) ||
          lastName.toLowerCase().includes(term) ||
          email.toLowerCase().includes(term) ||
          studentCode.toLowerCase().includes(term);
      });
    }

    // Aplicar clasificación
    filtered.sort((a, b) => {
      if (!a || !b) return 0;

      let valueA: any = a[this.sortField as keyof Student];
      let valueB: any = b[this.sortField as keyof Student];

      if (valueA === undefined || valueA === null) valueA = '';
      if (valueB === undefined || valueB === null) valueB = '';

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

    this.filteredStudents = filtered;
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

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadStudents();
  }

  onPageSizeChange(size: string | number): void {
    const newSize = typeof size === 'string' ? parseInt(size, 10) : size;
    this.pageSize = newSize;
    this.currentPage = 1;
    this.loadStudents();
  }

  onAddStudent(): void {
    this.router.navigate(['/students/create']);
  }

  onEditStudent(student: Student): void {
    this.router.navigate(['/students/edit', student.id]);
  }

  onViewStudent(student: Student): void {
    this.router.navigate(['/students/detail', student.id]);
  }

  onDeleteStudent(student: Student): void {
    if (!this.authService.canDelete()) {
      alert('No tienes permisos para eliminar estudiantes');
      return;
    }

    const confirmMessage = `¿Estás seguro de que deseas eliminar al estudiante ${student.firstName} ${student.lastName}?`;

    if (confirm(confirmMessage)) {
      this.studentService.delete(student.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadStudents();
            alert('Estudiante eliminado exitosamente');
          }
        },
        error: (error) => {
          alert(error || 'Error al eliminar estudiante');
        }
      });
    }
  }

  canManage(): boolean {
    return this.authService.canManageStudents();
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

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES');
  }

  trackByStudentId(index: number, student: Student): number {
    return student?.id || index;
  }
}
