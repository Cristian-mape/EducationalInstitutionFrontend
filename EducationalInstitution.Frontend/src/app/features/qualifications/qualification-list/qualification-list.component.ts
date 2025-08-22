import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { QualificationService } from '../../../core/services/qualification.service';
import { AuthService } from '../../../core/services/auth.service';
import { Qualification } from '../../../core/models/qualification.model';

@Component({
  selector: 'app-qualification-list',
  templateUrl: './qualification-list.component.html',
  styleUrls: ['./qualification-list.component.css']
})
export class QualificationListComponent implements OnInit {
  qualifications: Qualification[] = [];
  filteredQualifications: Qualification[] = [];
  loading = false;
  error = '';
  searchTerm = '';
  sortField = 'qualificationDate';
  sortDirection: 'asc' | 'desc' = 'desc';

  constructor(
    private qualificationService: QualificationService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadQualifications();
  }

  loadQualifications(): void {
    this.loading = true;
    this.error = '';

    this.qualificationService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.qualifications = response.data;
          this.applyFilters();
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar calificaciones';
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.qualifications];

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(qualification =>
        qualification.student?.firstName.toLowerCase().includes(term) ||
        qualification.student?.lastName.toLowerCase().includes(term) ||
        qualification.student?.studentCode.toLowerCase().includes(term) ||
        qualification.course?.name.toLowerCase().includes(term) ||
        qualification.course?.courseCode.toLowerCase().includes(term) ||
        qualification.comments.toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => {
      let valueA: any = a[this.sortField as keyof Qualification];
      let valueB: any = b[this.sortField as keyof Qualification];

      if (this.sortField === 'qualificationDate') {
        valueA = new Date(valueA).getTime();
        valueB = new Date(valueB).getTime();
      } else if (typeof valueA === 'string') {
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

    this.filteredQualifications = filtered;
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

  onAddQualification(): void {
    this.router.navigate(['/qualifications/create']);
  }

  onEditQualification(qualification: Qualification): void {
    this.router.navigate(['/qualifications/edit', qualification.id]);
  }

  onDeleteQualification(qualification: Qualification): void {
    if (!this.authService.canDelete()) {
      alert('No tienes permisos para eliminar calificaciones');
      return;
    }

    const studentName = qualification.student ?
      `${qualification.student.firstName} ${qualification.student.lastName}` : 'estudiante';
    const courseName = qualification.course?.name || 'curso';

    const confirmMessage = `¿Estás seguro de que deseas eliminar la calificación de ${studentName} en ${courseName}?`;

    if (confirm(confirmMessage)) {
      this.qualificationService.delete(qualification.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadQualifications();
            alert('Calificación eliminada exitosamente');
          }
        },
        error: (error) => {
          alert(error || 'Error al eliminar calificación');
        }
      });
    }
  }

  canManage(): boolean {
    return this.authService.canManageQualifications();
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

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES');
  }

  getGradeColor(grade: number): string {
    if (grade >= 4.5) return 'success';
    if (grade >= 3.5) return 'warning';
    return 'danger';
  }

  getGradeText(grade: number): string {
    if (grade >= 4.5) return 'Excelente';
    if (grade >= 4.0) return 'Sobresaliente';
    if (grade >= 3.5) return 'Aceptable';
    if (grade >= 3.0) return 'Insuficiente';
    return 'Deficiente';
  }

  getStudentName(qualification: Qualification): string {
    if (qualification.student) {
      return `${qualification.student.firstName} ${qualification.student.lastName}`;
    }
    return 'N/A';
  }

  getCourseName(qualification: Qualification): string {
    return qualification.course?.name || 'N/A';
  }
}
