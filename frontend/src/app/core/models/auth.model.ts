export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName?: string;
  phone?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    tokens: TokenPair;
  };
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string | null;
  displayName?: string;
  avatar?: string;
  phone?: string;
  employeeCode?: string;
  status: UserStatus;
  role: Role;
  organization?: Organization;
  branch?: Branch;
  permissions?: Permission[];
}

export interface Role {
  id: string;
  code: string;
  name: string;
  permissions?: RolePermission[];
}

export interface RolePermission {
  permission: Permission;
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canExport: boolean;
  canApprove: boolean;
}

export interface Permission {
  code: string;
  name: string;
  module: string;
}

export interface Organization {
  id: string;
  code: string;
  name: string;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ApiError[];
  meta?: PaginationMeta;
}

export interface ApiError {
  field?: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
