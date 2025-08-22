import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CourseService } from '../../../core/services/course.service';
import { ProfessorService } from '../../../core/services/professor.service';
import { Course, CreateCourseDto, UpdateCourseDto } from '../../../core/models/course.model';
import { Professor } from '../../../core/models/professor.model';

@Component({
  selector: 'app-course-form',
  templateUrl: './course-form.component.html',
  styleUrls: ['./course-form.component.css']
})
export class CourseFormComponent implements OnInit {
  courseForm: FormGroup;
  professors: Professor[] = [];
  isEditMode = false;
  courseId: number | null = null;
  loading = false;
  saving = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private courseService: CourseService,
    private professorService: ProfessorService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.courseForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadProfessors();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.courseId = +params['id'];
        this.isEditMode = true;
        this.loadCourse();
      }
    });
  }

  private createForm(): FormGroup {
    return this.formBuilder.group({
      courseCode: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{3,10}$/)]],
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      credits: ['', [Validators.required, Validators.min(1), Validators.max(10)]],
      professorId: ['', [Validators.required]]
    });
  }

  private loadProfessors(): void {
    this.professorService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.professors = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading professors:', error);
      }
    });
  }

  private loadCourse(): void {
    if (!this.courseId) return;

    this.loading = true;
    this.courseService.getById(this.courseId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.populateForm(response.data);
        }
        this.loading = false;
      },
      error: (error) => {
        this.error = error || 'Error al cargar el curso';
        this.loading = false;
      }
    });
  }

  private populateForm(course: Course): void {
    this.courseForm.patchValue({
      courseCode: course.courseCode,
      name: course.name,
      description: course.description,
      credits: course.credits,
      professorId: course.professorId
    });
  }

  get f() { return this.courseForm.controls; }

  onSubmit(): void {
    if (this.courseForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.saving = true;
    this.error = '';

    const formValue = this.courseForm.value;
    const courseData = {
      courseCode: formValue.courseCode.toUpperCase(),
      name: formValue.name.trim(),
      description: formValue.description.trim(),
      credits: +formValue.credits,
      professorId: +formValue.professorId
    };

    if (this.isEditMode && this.courseId) {
      this.updateCourse(courseData);
    } else {
      this.createCourse(courseData);
    }
  }

  private createCourse(courseData: CreateCourseDto): void {
    this.courseService.create(courseData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/courses']);
        }
      },
      error: (error) => {
        this.error = error || 'Error al crear el curso';
        this.saving = false;
      }
    });
  }

  private updateCourse(courseData: UpdateCourseDto): void {
    if (!this.courseId) return;

    const updateData = { ...courseData, id: this.courseId };

    this.courseService.update(this.courseId, updateData).subscribe({
      next: (response) => {
        if (response.success) {
          this.router.navigate(['/courses']);
        }
      },
      error: (error) => {
        this.error = error || 'Error al actualizar el curso';
        this.saving = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/courses']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.courseForm.controls).forEach(key => {
      const control = this.courseForm.get(key);
      control?.markAsTouched();
    });
  }

  generateCourseCode(): void {
    const name = this.f['name'].value || '';

    if (name.length >= 3) {
      const prefix = name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, '');
      const randomNumber = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const generatedCode = `${prefix}${randomNumber}`;

      this.f['courseCode'].setValue(generatedCode);
    }
  }

  getProfessorName(professor: Professor): string {
    return `${professor.firstName} ${professor.lastName} - ${professor.department}`;
  }
}
