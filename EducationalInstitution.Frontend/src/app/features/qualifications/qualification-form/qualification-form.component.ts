import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { QualificationService } from '../../../core/services/qualification.service';
import { StudentService } from '../../../core/services/student.service';
import { CourseService } from '../../../core/services/course.service';
import { Qualification, CreateQualificationDto, UpdateQualificationDto } from '../../../core/models/qualification.model';
import { Student } from '../../../core/models/student.model';
import { Course } from '../../../core/models/course.model';

@Component({
  selector: 'app-qualification-form',
  templateUrl: './qualification-form.component.html',
  styleUrls: ['./qualification-form.component.css']
})
export class QualificationFormComponent implements OnInit {
  qualificationForm: FormGroup;
  students: Student[] = [];
  courses: Course[] = [];
  isEditMode = false;
  qualificationId: number | null = null;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private qualificationService: QualificationService,
    private studentService: StudentService,
    private courseService: CourseService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.qualificationForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadStudents();
    this.loadCourses();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.qualificationId = +params['id'];
        this.isEditMode = true;
        this.loadQualification();
      }
    });
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      studentId: ['', [Validators.required]],
      courseId: ['', [Validators.required]],
      grade: ['', [Validators.required, Validators.min(0), Validators.max(5)]],
      comments: ['', [Validators.maxLength(500)]],
      qualificationDate: ['', [Validators.required]]
    });
  }

  private loadStudents(): void {
    this.studentService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.students = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading students:', error);
      }
    });
  }

  private loadCourses(): void {
    this.courseService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.courses = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading courses:', error);
      }
    });
  }

  private loadQualification(): void {
    if (!this.qualificationId) return;

    this.loading = true;
    this.qualificationService.getById(this.qualificationId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.populateForm(response.data);
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar la calificación';
        this.loading = false;
      }
    });
  }

  private populateForm(qualification: Qualification): void {
    const qualificationDate = new Date(qualification.qualificationDate).toISOString().split('T')[0];

    this.qualificationForm.patchValue({
      studentId: qualification.studentId,
      courseId: qualification.courseId,
      grade: qualification.grade,
      comments: qualification.comments,
      qualificationDate: qualificationDate
    });
  }

  get f() { return this.qualificationForm.controls; }

  onSubmit(): void {
    if (this.qualificationForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.saving = true;
    this.error = '';

    const formValue = this.qualificationForm.value;
    const qualificationData = {
      studentId: +formValue.studentId,
      courseId: +formValue.courseId,
      grade: +formValue.grade,
      comments: formValue.comments.trim(),
      qualificationDate: new Date(formValue.qualificationDate)
    };

    if (this.isEditMode && this.qualificationId) {
      this.updateQualification(qualificationData);
    } else {
      this.createQualification(qualificationData);
    }
  }

  private createQualification(qualificationData: CreateQualificationDto): void {
    this.qualificationService.create(qualificationData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/qualifications']);
        }
      },
      error: (error) => {
        this.error = error || 'Error al crear la calificación';
        this.saving = false;
      }
    });
  }

  private updateQualification(qualificationData: UpdateQualificationDto): void {
    if (!this.qualificationId) return;

    this.qualificationService.update(this.qualificationId, qualificationData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/qualifications']);
        }
      },
      error: (error) => {
        this.error = error || 'Error al actualizar la calificación';
        this.saving = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/qualifications']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.qualificationForm.controls).forEach(key => {
      const control = this.qualificationForm.get(key);
      control?.markAsTouched();
    });
  }

  // Obtener nombre completo del estudiante
  getStudentName(student: Student): string {
    return `${student.firstName} ${student.lastName} - ${student.studentCode}`;
  }

  // Obtener nombre del curso con código
  getCourseName(course: Course): string {
    return `${course.name} (${course.courseCode})`;
  }

  // Obtener estado de la calificación basado en la nota
  getGradeStatus(grade: number): string {
    if (grade >= 4.5) return 'Excelente';
    if (grade >= 4.0) return 'Sobresaliente';
    if (grade >= 3.5) return 'Aceptable';
    if (grade >= 3.0) return 'Insuficiente';
    return 'Deficiente';
  }

  // Obtener la fecha de hoy en formato YYYY-MM-DD
  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Obtener mensaje de error para un campo específico
  getFieldError(fieldName: string): string | null {
    const field = this.qualificationForm.get(fieldName);
    if (field && field.invalid && field.touched) {
      if (field.errors?.['required']) {
        return `${this.getFieldLabel(fieldName)} es requerido`;
      }
      if (field.errors?.['min']) {
        return `La calificación mínima es ${field.errors['min'].min}`;
      }
      if (field.errors?.['max']) {
        return `La calificación máxima es ${field.errors['max'].max}`;
      }
      if (field.errors?.['maxlength']) {
        return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      }
    }
    return null;
  }

  // Obtener etiqueta del campo para mensajes de error
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      studentId: 'Estudiante',
      courseId: 'Curso',
      grade: 'Calificación',
      comments: 'Comentarios',
      qualificationDate: 'Fecha de calificación'
    };
    return labels[fieldName] || fieldName;
  }

  // Manejar cambio en la calificación para mostrar estado
  onGradeChange(): void {
    const grade = this.f['grade'].value;
    if (grade !== null && grade !== undefined && grade !== '') {
      const status = this.getGradeStatus(+grade);
      console.log(`Calificación: ${grade} - Estado: ${status}`);
    }
  }
}
