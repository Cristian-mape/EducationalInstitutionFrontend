import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { Student, CreateStudentDto, UpdateStudentDto } from '../../../core/models/student.model';

@Component({
  selector: 'app-student-form',
  templateUrl: './student-form.component.html',
  styleUrls: ['./student-form.component.css']
})
export class StudentFormComponent implements OnInit {
  studentForm: FormGroup;
  isEditMode = false;
  studentId: number | null = null;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private studentService: StudentService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.studentForm = this.createForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.studentId = +params['id'];
        this.isEditMode = true;
        this.loadStudent();
      }
    });
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      studentCode: ['', [
        Validators.required,
        Validators.pattern(/^[A-Z0-9]{3,10}$/)
      ]],
      firstName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-ZÀ-ÿ\s]+$/)
      ]],
      lastName: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-ZÀ-ÿ\s]+$/)
      ]],
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.maxLength(100)
      ]],
      phone: ['', [
        Validators.required,
        Validators.pattern(/^[\d\-\+\(\)\s]+$/)
      ]],
      enrollmentDate: ['', [Validators.required]]
    });
  }

  private loadStudent(): void {
    if (!this.studentId) return;

    this.loading = true;
    this.error = '';

    this.studentService.getById(this.studentId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.populateForm(response.data);
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar el estudiante';
        this.loading = false;
      }
    });
  }

  private populateForm(student: Student): void {
    // Formatear fecha para input
    const enrollmentDate = new Date(student.enrollmentDate).toISOString().split('T')[0];

    this.studentForm.patchValue({
      studentCode: student.studentCode,
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      phone: student.phone,
      enrollmentDate: enrollmentDate
    });
  }

  get f() { return this.studentForm.controls; }

  onSubmit(): void {
    if (this.studentForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.saving = true;
    this.error = '';

    const formValue = this.studentForm.value;
    const studentData = {
      studentCode: formValue.studentCode.toUpperCase(),
      firstName: formValue.firstName.trim(),
      lastName: formValue.lastName.trim(),
      email: formValue.email.toLowerCase().trim(),
      phone: formValue.phone.trim(),
      enrollmentDate: new Date(formValue.enrollmentDate)
    };

    if (this.isEditMode && this.studentId) {
      this.updateStudent(studentData);
    } else {
      this.createStudent(studentData);
    }
  }

  private createStudent(studentData: CreateStudentDto): void {
    this.studentService.create(studentData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/students'], {
            queryParams: { created: 'true' }
          });
        }
      },
      error: (error) => {
        this.error = error || 'Error al crear el estudiante';
        this.saving = false;
      }
    });
  }

  private updateStudent(studentData: UpdateStudentDto): void {
    if (!this.studentId) return;

    this.studentService.update(this.studentId, studentData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/students'], {
            queryParams: { updated: 'true' }
          });
        }
      },
      error: (error) => {
        this.error = error || 'Error al actualizar el estudiante';
        this.saving = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/students']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.studentForm.controls).forEach(key => {
      const control = this.studentForm.get(key);
      control?.markAsTouched();
    });
  }

  // Generar código de estudiante automáticamente
  generateStudentCode(): void {
    const firstName = this.f['firstName'].value || '';
    const lastName = this.f['lastName'].value || '';

    if (firstName.length >= 2 && lastName.length >= 2) {
      const prefix = (firstName.substring(0, 2) + lastName.substring(0, 2)).toUpperCase();
      const randomNumber = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const generatedCode = `EST${prefix}${randomNumber}`;

      this.f['studentCode'].setValue(generatedCode);
    }
  }

  // Obtener la fecha de hoy en formato YYYY-MM-DD
  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Obtener mensaje de error para un campo específico
  getFieldError(fieldName: string): string | null {
    const field = this.studentForm.get(fieldName);
    if (field && field.invalid && field.touched) {
      if (field.errors?.['required']) {
        return `${this.getFieldLabel(fieldName)} es requerido`;
      }
      if (field.errors?.['email']) {
        return 'Formato de email inválido';
      }
      if (field.errors?.['minlength']) {
        return `Mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors?.['maxlength']) {
        return `Máximo ${field.errors['maxlength'].requiredLength} caracteres`;
      }
      if (field.errors?.['pattern']) {
        return this.getPatternError(fieldName);
      }
    }
    return null;
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      studentCode: 'Código de estudiante',
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Email',
      phone: 'Teléfono',
      enrollmentDate: 'Fecha de inscripción'
    };
    return labels[fieldName] || fieldName;
  }

  private getPatternError(fieldName: string): string {
    const errors: { [key: string]: string } = {
      studentCode: 'Debe contener solo letras mayúsculas y números (3-10 caracteres)',
      firstName: 'Solo se permiten letras y espacios',
      lastName: 'Solo se permiten letras y espacios',
      phone: 'Formato de teléfono inválido'
    };
    return errors[fieldName] || 'Formato inválido';
  }
}
