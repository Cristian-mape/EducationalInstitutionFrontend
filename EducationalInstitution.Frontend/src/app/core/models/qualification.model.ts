import { Course } from "./course.model";
import { Student } from "./student.model";

export interface Qualification {
  id: number;
  studentId: number;
  courseId: number;
  grade: number;
  comments: string;
  qualificationDate: Date;
  student?: Student;
  course?: Course;
}

export interface CreateQualificationDto {
  studentId: number;
  courseId: number;
  grade: number;
  comments: string;
  qualificationDate: Date;
}

export interface UpdateQualificationDto {
  studentId: number;
  courseId: number;
  grade: number;
  comments: string;
  qualificationDate: Date;
}
