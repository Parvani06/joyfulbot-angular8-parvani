/**
 * User Model
 * Represents a user entity in the Student Course Management Portal
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  createdAt: Date;
  isActive: boolean;
}

/**
 * Auth User - User object with authentication token
 */
export interface AuthUser extends User {
  token: string;
  expiresAt: Date;
}
