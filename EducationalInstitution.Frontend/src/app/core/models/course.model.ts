import { Professor } from "./professor.model";

export interface Course {
  id: number;
  courseCode: string;
  name: string;
  description: string;
  credits: number;
  professorId: number;
  professor?: Professor;
}

export interface CreateCourseDto {
  courseCode: string;
  name: string;
  description: string;
  credits: number;
  professorId: number;
}

export interface UpdateCourseDto {
  courseCode: string;
  name: string;
  description: string;
  credits: number;
  professorId: number;
}

