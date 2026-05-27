export interface ApiUserDto {
  id: string;
  name: string;
  email: string;
  password?: string;
  role?: 'student' | 'instructor' | 'admin';
  token?: string;
  createdAt?: string;
  isActive?: boolean;
  expiresAt?: string;
}
