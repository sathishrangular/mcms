import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { successResponse } from '../../utils/response';
import { AuthRequest } from '../../middleware/auth';
import {
  LoginInput,
  RegisterInput,
  RefreshTokenInput,
  ChangePasswordInput,
} from './auth.validation';

class AuthController {
  // Login
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data: LoginInput = req.body;
      const ipAddress = req.ip || req.socket.remoteAddress;
      const userAgent = req.headers['user-agent'];

      const result = await authService.login(data, ipAddress, userAgent);

      successResponse(res, 'Login successful', result);
    } catch (error) {
      next(error);
    }
  }

  // Register
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data: RegisterInput = req.body;
      const result = await authService.register(data);

      successResponse(res, 'Registration successful', result, 201);
    } catch (error) {
      next(error);
    }
  }

  // Refresh token
  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken }: RefreshTokenInput = req.body;
      const tokens = await authService.refreshToken(refreshToken);

      successResponse(res, 'Token refreshed successfully', tokens);
    } catch (error) {
      next(error);
    }
  }

  // Logout
  async logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const refreshToken = req.body.refreshToken;

      if (userId) {
        await authService.logout(userId, refreshToken);
      }

      successResponse(res, 'Logout successful');
    } catch (error) {
      next(error);
    }
  }

  // Change password
  async changePassword(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.user?.userId;
      const data: ChangePasswordInput = req.body;

      if (!userId) {
        throw new Error('User not authenticated');
      }

      await authService.changePassword(userId, data);

      successResponse(res, 'Password changed successfully');
    } catch (error) {
      next(error);
    }
  }

  // Get profile
  async getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        throw new Error('User not authenticated');
      }

      const profile = await authService.getProfile(userId);

      successResponse(res, 'Profile retrieved successfully', profile);
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
export default authController;
