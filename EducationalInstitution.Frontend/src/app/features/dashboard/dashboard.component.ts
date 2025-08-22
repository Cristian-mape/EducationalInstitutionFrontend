import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { StudentService } from '../../core/services/student.service';
import { ProfessorService } from '../../core/services/professor.service';
import { CourseService } from '../../core/services/course.service';
import { QualificationService } from '../../core/services/qualification.service';
import { User, UserRole } from '../../core/models/user.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  loading = true;

  // Estadísticas del dashboard
  stats = {
    totalStudents: 0,
    totalProfessors: 0,
    totalCourses: 0,
    totalQualifications: 0,
    averageGrade: 0
  };

  // Actividades recientes (datos de demostración)
  recentActivities = [
    { type: 'student', action: 'Nuevo estudiante registrado', name: 'Juan Pérez', time: '2 horas' },
    { type: 'qualification', action: 'Calificación registrada', name: 'María García - Matemáticas', time: '4 horas' },
    { type: 'course', action: 'Curso creado', name: 'Física Avanzada', time: '1 día' },
    { type: 'professor', action: 'Profesor asignado', name: 'Dr. Carlos López', time: '2 días' }
  ];

  // Enlaces de acceso rápido basados en el rol del usuario
  quickLinks: any[] = [];

  constructor(
    public authService: AuthService, // Público para usar en el template
    private studentService: StudentService,
    private professorService: ProfessorService,
    private courseService: CourseService,
    private qualificationService: QualificationService
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.setupQuickLinks();
    this.loadDashboardData();
  }

  // Configurar los enlaces de acceso rápido según el rol del usuario
  private setupQuickLinks(): void {
    if (!this.currentUser) return;

    const baseLinks = [
      {
        title: 'Estudiantes',
        description: 'Gestionar estudiantes',
        route: '/students',
        icon: 'bi-person-fill',
        color: 'primary',
        canAccess: this.authService.canManageStudents() || this.currentUser.role === UserRole.Professor
      },
      {
        title: 'Profesores',
        description: 'Gestionar profesores',
        route: '/professors',
        icon: 'bi-person-badge',
        color: 'success',
        canAccess: this.authService.canManageProfessors()
      },
      {
        title: 'Cursos',
        description: 'Gestionar cursos',
        route: '/courses',
        icon: 'bi-book',
        color: 'warning',
        canAccess: this.authService.canManageCourses() || this.currentUser.role === UserRole.Professor
      },
      {
        title: 'Calificaciones',
        description: 'Gestionar calificaciones',
        route: '/qualifications',
        icon: 'bi-clipboard-data',
        color: 'info',
        canAccess: this.authService.canManageQualifications()
      }
    ];

    // Filtrar enlaces según los permisos del usuario
    this.quickLinks = baseLinks.filter(link => link.canAccess);
  }

  // Cargar los datos del dashboard
  private loadDashboardData(): void {
    this.loading = true;

    // Crear array de observables basado en los permisos del usuario
    const requests = [];

    if (this.authService.canManageStudents() || this.currentUser?.role === UserRole.Professor) {
      requests.push(this.studentService.getAll());
    }

    if (this.authService.canManageProfessors()) {
      requests.push(this.professorService.getAll());
    }

    if (this.authService.canManageCourses() || this.currentUser?.role === UserRole.Professor) {
      requests.push(this.courseService.getAll());
    }

    if (this.authService.canManageQualifications()) {
      requests.push(this.qualificationService.getAll());
    }

    if (requests.length === 0) {
      this.loading = false;
      return;
    }

    // Ejecutar todas las peticiones en paralelo
    forkJoin(requests).subscribe({
      next: (responses) => {
        let index = 0;

        // Procesar respuesta de estudiantes
        if (this.authService.canManageStudents() || this.currentUser?.role === UserRole.Professor) {
          this.stats.totalStudents = responses[index]?.data?.length || 0;
          index++;
        }

        // Procesar respuesta de profesores
        if (this.authService.canManageProfessors()) {
          this.stats.totalProfessors = responses[index]?.data?.length || 0;
          index++;
        }

        // Procesar respuesta de cursos
        if (this.authService.canManageCourses() || this.currentUser?.role === UserRole.Professor) {
          this.stats.totalCourses = responses[index]?.data?.length || 0;
          index++;
        }

        // Procesar respuesta de calificaciones
        if (this.authService.canManageQualifications()) {
          const qualifications = responses[index]?.data || [];
          this.stats.totalQualifications = qualifications.length;

          // Calcular promedio general
          if (qualifications.length > 0) {
            const totalGrades = qualifications.reduce((sum: number, q: any) => sum + (q.grade || 0), 0);
            this.stats.averageGrade = totalGrades / qualifications.length;
          }
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar datos del dashboard:', error);
        this.loading = false;
      }
    });
  }

  // Verificar si el usuario actual es estudiante
  isStudentRole(): boolean {
    return this.currentUser?.role === UserRole.Student;
  }

  // Obtener el nombre del rol del usuario actual
  getRoleDisplayName(): string {
    if (!this.currentUser) return '';

    switch (this.currentUser.role) {
      case UserRole.Admin: return 'Administrador';
      case UserRole.Coordinator: return 'Coordinador';
      case UserRole.Professor: return 'Profesor';
      case UserRole.Student: return 'Estudiante';
      default: return 'Usuario';
    }
  }

  // Obtener el saludo según la hora del día
  getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  }


  // Obtener la fecha actual formateada
  getCurrentDate(): string {
    const now = new Date();
    return now.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Formatear números con un decimal
  formatNumber(value: number): string {
    return value.toFixed(1);
  }

  // Obtener el icono según el tipo de actividad
  getActivityIcon(type: string): string {
    switch (type) {
      case 'student': return 'bi-person-plus';
      case 'professor': return 'bi-person-badge';
      case 'course': return 'bi-book';
      case 'qualification': return 'bi-clipboard-check';
      default: return 'bi-activity';
    }
  }

  // Obtener el color según el tipo de actividad
  getActivityColor(type: string): string {
    switch (type) {
      case 'student': return 'primary';
      case 'professor': return 'success';
      case 'course': return 'warning';
      case 'qualification': return 'info';
      default: return 'secondary';
    }
  }
}
