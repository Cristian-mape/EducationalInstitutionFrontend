import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ProfessorService } from '../../../core/services/professor.service';
import { Professor, CreateProfessorDto, UpdateProfessorDto } from '../../../core/models/professor.model';

@Component({
  selector: 'app-professor-form',
  templateUrl: './professor-form.component.html',
  styleUrls: ['./professor-form.component.css']
})
export class ProfessorFormComponent implements OnInit {
  professorForm: FormGroup;
  isEditMode = false;
  professorId: number | null = null;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private professorService: ProfessorService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.professorForm = this.createForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.professorId = +params['id'];
        this.isEditMode = true;
        this.loadProfessor();
      }
    });
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      employeeCode: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{3,10}$/)]],
      firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      department: ['', [Validators.required]],
      specialization: ['', [Validators.required]],
      hireDate: ['', [Validators.required]]
    });
  }

  private loadProfessor(): void {
    if (!this.professorId) return;

    this.loading = true;
    this.professorService.getById(this.professorId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.populateForm(response.data);
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar el profesor';
        this.loading = false;
      }
    });
  }

  private populateForm(professor: Professor): void {
    const hireDate = new Date(professor.hireDate).toISOString().split('T')[0];

    this.professorForm.patchValue({
      employeeCode: professor.employeeCode,
      firstName: professor.firstName,
      lastName: professor.lastName,
      email: professor.email,
      phone: professor.phone,
      department: professor.department,
      specialization: professor.specialization,
      hireDate: hireDate
    });
  }

  get f() { return this.professorForm.controls; }

  onSubmit(): void {
    if (this.professorForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.saving = true;
    this.error = '';

    const formValue = this.professorForm.value;
    const professorData = {
      employeeCode: formValue.employeeCode.toUpperCase(),
      firstName: formValue.firstName.trim(),
      lastName: formValue.lastName.trim(),
      email: formValue.email.toLowerCase().trim(),
      phone: formValue.phone.trim(),
      department: formValue.department.trim(),
      specialization: formValue.specialization.trim(),
      hireDate: new Date(formValue.hireDate)
    };

    if (this.isEditMode && this.professorId) {
      this.updateProfessor(professorData);
    } else {
      this.createProfessor(professorData);
    }
  }

  private createProfessor(professorData: CreateProfessorDto): void {
    this.professorService.create(professorData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/professors']);
        }
      },
      error: (error) => {
        this.error = error || 'Error al crear el profesor';
        this.saving = false;
      }
    });
  }

  private updateProfessor(professorData: UpdateProfessorDto): void {
    if (!this.professorId) return;

    this.professorService.update(this.professorId, professorData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/professors']);
        }
      },
      error: (error) => {
        this.error = error || 'Error al actualizar el profesor';
        this.saving = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/professors']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.professorForm.controls).forEach(key => {
      const control = this.professorForm.get(key);
      control?.markAsTouched();
    });
  }

  // Generar código de empleado automáticamente
  generateEmployeeCode(): void {
    const firstName = this.f['firstName'].value || '';
    const lastName = this.f['lastName'].value || '';

    if (firstName.length >= 2 && lastName.length >= 2) {
      const prefix = (firstName.substring(0, 2) + lastName.substring(0, 2)).toUpperCase();
      const randomNumber = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const generatedCode = `PROF${prefix}${randomNumber}`;

      this.f['employeeCode'].setValue(generatedCode);
    }
  }

  // Obtener la fecha de hoy en formato YYYY-MM-DD para el input date
  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Obtener mensaje de error para un campo específico
  getFieldError(fieldName: string): string | null {
    const field = this.professorForm.get(fieldName);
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

  // Obtener etiqueta del campo para mensajes de error
  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      employeeCode: 'Código de empleado',
      firstName: 'Nombre',
      lastName: 'Apellido',
      email: 'Email',
      phone: 'Teléfono',
      department: 'Departamento',
      specialization: 'Especialización',
      hireDate: 'Fecha de contratación'
    };
    return labels[fieldName] || fieldName;
  }

  // Obtener mensaje de error para patrones específicos
  private getPatternError(fieldName: string): string {
    const errors: { [key: string]: string } = {
      employeeCode: 'Debe contener solo letras mayúsculas y números (3-10 caracteres)',
      firstName: 'Solo se permiten letras y espacios',
      lastName: 'Solo se permiten letras y espacios',
      phone: 'Formato de teléfono inválido'
    };
    return errors[fieldName] || 'Formato inválido';
  }
}
