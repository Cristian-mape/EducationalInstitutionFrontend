import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { QualificationService } from '../../../core/services/qualification.service';
import { AuthService } from '../../../core/services/auth.service';
import { Student } from '../../../core/models/student.model';
import { Qualification } from '../../../core/models/qualification.model';

@Component({
  selector: 'app-student-detail',
  templateUrl: './student-detail.component.html',
  styleUrls: ['./student-detail.component.css']
})
export class StudentDetailComponent implements OnInit {
  student: Student | null = null;
  qualifications: Qualification[] = [];
  loading = false;
  error = '';
  averageGrade = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private qualificationService: QualificationService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const studentId = this.route.snapshot.params['id'];
    if (studentId) {
      this.loadStudentData(+studentId);
    }
  }

  private loadStudentData(studentId: number): void {
    this.loading = true;
    this.error = '';

    // Cargar información básica del estudiante
    this.studentService.getById(studentId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.student = response.data;
          this.loadQualifications(studentId);
        } else {
          this.error = 'Estudiante no encontrado';
          this.loading = false;
        }
      },
      error: (error) => {
        this.error = error || 'Error al cargar datos del estudiante';
        this.loading = false;
      }
    });
  }

  private loadQualifications(studentId: number): void {
    this.qualificationService.getByStudent(studentId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.qualifications = response.data;
          this.calculateAverageGrade();
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading qualifications:', error);
        this.loading = false;
      }
    });
  }

  private calculateAverageGrade(): void {
    if (this.qualifications.length > 0) {
      const total = this.qualifications.reduce((sum, q) => sum + q.grade, 0);
      this.averageGrade = total / this.qualifications.length;
    }
  }

  // Navegar a la edición del estudiante
  onEdit(): void {
    if (this.student) {
      this.router.navigate(['/students/edit', this.student.id]);
    }
  }

  // Volver a la lista de estudiantes
  onBack(): void {
    this.router.navigate(['/students']);
  }

  // Verificar si el usuario puede editar
  canEdit(): boolean {
    return this.authService.canManageStudents();
  }

  // Formatear fecha para mostrar
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES');
  }

  // Obtener color según la calificación
  getGradeColor(grade: number): string {
    if (grade >= 4.5) return 'success';
    if (grade >= 3.5) return 'warning';
    return 'danger';
  }

  // Obtener texto del estado según la calificación
  getGradeText(grade: number): string {
    if (grade >= 4.5) return 'Excelente';
    if (grade >= 4.0) return 'Sobresaliente';
    if (grade >= 3.5) return 'Aceptable';
    if (grade >= 3.0) return 'Insuficiente';
    return 'Deficiente';
  }

  // Formatear calificación con un decimal
  formatGrade(grade: number): string {
    return grade.toFixed(1);
  }

  // Obtener porcentaje de materias aprobadas
  getApprovalPercentage(): number {
    if (this.qualifications.length === 0) return 0;

    const approvedCount = this.qualifications.filter(q => q.grade >= 3.0).length;
    const percentage = (approvedCount / this.qualifications.length) * 100;
    return Math.round(percentage);
  }

  // Obtener nombre del curso para mostrar
  getCourseDisplayName(qualification: Qualification): string {
    return qualification.course?.name || 'N/A';
  }

  // Obtener código del curso para mostrar
  getCourseCode(qualification: Qualification): string {
    return qualification.course?.courseCode || '';
  }

  // Obtener comentarios para mostrar
  getCommentsDisplay(qualification: Qualification): string {
    return qualification.comments || 'Sin comentarios';
  }
}
