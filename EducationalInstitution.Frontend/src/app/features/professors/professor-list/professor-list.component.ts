import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProfessorService } from '../../../core/services/professor.service';
import { AuthService } from '../../../core/services/auth.service';
import { Professor } from '../../../core/models/professor.model';

@Component({
  selector: 'app-professor-list',
  templateUrl: './professor-list.component.html',
  styleUrls: ['./professor-list.component.css']
})
export class ProfessorListComponent implements OnInit {
  professors: Professor[] = [];
  filteredProfessors: Professor[] = [];
  loading = false;
  error = '';
  searchTerm = '';
  sortField = 'firstName';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private professorService: ProfessorService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadProfessors();
  }

  loadProfessors(): void {
    this.loading = true;
    this.error = '';

    this.professorService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.professors = response.data;
          this.applyFilters();
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar profesores';
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.professors];

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(professor =>
        professor.firstName.toLowerCase().includes(term) ||
        professor.lastName.toLowerCase().includes(term) ||
        professor.email.toLowerCase().includes(term) ||
        professor.employeeCode.toLowerCase().includes(term) ||
        professor.department.toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => {
      let valueA: any = a[this.sortField as keyof Professor];
      let valueB: any = b[this.sortField as keyof Professor];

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

    this.filteredProfessors = filtered;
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

  onAddProfessor(): void {
    this.router.navigate(['/professors/create']);
  }

  onEditProfessor(professor: Professor): void {
    this.router.navigate(['/professors/edit', professor.id]);
  }

  onDeleteProfessor(professor: Professor): void {
    if (!this.authService.canDelete()) {
      alert('No tienes permisos para eliminar profesores');
      return;
    }

    const confirmMessage = `¿Estás seguro de que deseas eliminar al profesor ${professor.firstName} ${professor.lastName}?`;

    if (confirm(confirmMessage)) {
      this.professorService.delete(professor.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadProfessors();
            alert('Profesor eliminado exitosamente');
          }
        },
        error: (error) => {
          alert(error || 'Error al eliminar profesor');
        }
      });
    }
  }

  canManage(): boolean {
    return this.authService.canManageProfessors();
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
}
