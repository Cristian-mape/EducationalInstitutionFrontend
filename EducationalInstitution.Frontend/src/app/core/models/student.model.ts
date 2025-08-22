export interface Student {
  id: number;
  studentCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  enrollmentDate: Date;
}

export interface CreateStudentDto {
  studentCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  enrollmentDate: Date;
}

export interface UpdateStudentDto {
  studentCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  enrollmentDate: Date;
}
