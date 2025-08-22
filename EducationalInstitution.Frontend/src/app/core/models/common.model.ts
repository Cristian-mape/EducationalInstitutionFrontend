import { Student } from "./student.model";

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface ApiStudentPaginatedResponse {
  students: Student[]; 
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
