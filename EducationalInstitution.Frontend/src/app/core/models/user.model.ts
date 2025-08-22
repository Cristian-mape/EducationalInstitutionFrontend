export interface User {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  token: string;
  refreshToken: string;
  tokenExpiration: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: User;
}

export enum UserRole {
  Admin = 1,
  Coordinator = 2,
  Professor = 3,
  Student = 4
}
