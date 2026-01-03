import { Request } from 'express';

export interface JwtPayload {
  userId: string;
  email: string;
  roleId: string;
  roleCode: string;
  organizationId?: string;
  branchId?: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload & {
    permissions?: string[];
  };
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
