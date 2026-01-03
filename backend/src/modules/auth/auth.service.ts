import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../../config/database';
import { config } from '../../config';
import {
  UnauthorizedError,
  BadRequestError,
  NotFoundError,
  ConflictError,
} from '../../utils/AppError';
import {
  LoginInput,
  RegisterInput,
  ChangePasswordInput,
} from './auth.validation';
import { TokenPair, JwtPayload } from '../../types';

class AuthService {
  // Generate access token
  private generateAccessToken(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  }

  // Generate refresh token
  private generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn,
    });
  }

  // Generate token pair
  private generateTokenPair(payload: JwtPayload): TokenPair {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  // Hash password
  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, config.bcrypt.saltRounds);
  }

  // Compare password
  private async comparePassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  // Login
  async login(
    data: LoginInput,
    ipAddress?: string,
    userAgent?: string
  ): Promise<{
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string | null;
      role: { code: string; name: string };
    };
    tokens: TokenPair;
  }> {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
      include: {
        role: {
          select: { id: true, code: true, name: true },
        },
        organization: {
          select: { id: true, name: true },
        },
        branch: {
          select: { id: true, name: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedError(
        'Account is temporarily locked. Please try again later.'
      );
    }

    // Check password
    const isPasswordValid = await this.comparePassword(data.password, user.password);
    if (!isPasswordValid) {
      // Increment failed login attempts
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: user.failedLoginAttempts + 1,
          // Lock account after 5 failed attempts for 30 minutes
          lockedUntil:
            user.failedLoginAttempts >= 4
              ? new Date(Date.now() + 30 * 60 * 1000)
              : null,
        },
      });
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedError('Account is not active');
    }

    // Generate tokens
    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleCode: user.role.code,
      organizationId: user.organizationId || undefined,
      branchId: user.branchId || undefined,
    };

    const tokens = this.generateTokenPair(tokenPayload);

    // Save refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.token.create({
      data: {
        token: tokens.refreshToken,
        type: 'REFRESH',
        userId: user.id,
        expiresAt,
      },
    });

    // Create session
    await prisma.session.create({
      data: {
        token: uuidv4(),
        userId: user.id,
        ipAddress,
        userAgent,
        expiresAt,
      },
    });

    // Update user login info
    await prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        lastLoginIp: ipAddress,
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'LOGIN',
        module: 'auth',
        userId: user.id,
        ipAddress,
        userAgent,
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: {
          code: user.role.code,
          name: user.role.name,
        },
      },
      tokens,
    };
  }

  // Register
  async register(data: RegisterInput): Promise<{
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string | null;
    };
  }> {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email.toLowerCase() },
          data.phone ? { phone: data.phone } : {},
        ],
      },
    });

    if (existingUser) {
      throw new ConflictError('User with this email or phone already exists');
    }

    // Get default role (or create if not exists)
    let defaultRole = await prisma.role.findFirst({
      where: { code: 'USER' },
    });

    if (!defaultRole) {
      defaultRole = await prisma.role.create({
        data: {
          code: 'USER',
          name: 'User',
          description: 'Default user role',
          level: 1,
          isSystem: true,
        },
      });
    }

    // Hash password
    const hashedPassword = await this.hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        roleId: defaultRole.id,
        status: 'ACTIVE', // For now, auto-activate. Change to PENDING for email verification
      },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'REGISTER',
        module: 'auth',
        userId: user.id,
        entityId: user.id,
        entityType: 'User',
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  // Refresh token
  async refreshToken(refreshToken: string): Promise<TokenPair> {
    // Verify refresh token
    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as JwtPayload;
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Check if token exists and is not revoked
    const storedToken = await prisma.token.findFirst({
      where: {
        token: refreshToken,
        type: 'REFRESH',
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!storedToken) {
      throw new UnauthorizedError('Refresh token not found or expired');
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        role: { select: { code: true } },
      },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedError('User not found or inactive');
    }

    // Revoke old refresh token
    await prisma.token.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    // Generate new token pair
    const tokenPayload: JwtPayload = {
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleCode: user.role.code,
      organizationId: user.organizationId || undefined,
      branchId: user.branchId || undefined,
    };

    const tokens = this.generateTokenPair(tokenPayload);

    // Save new refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.token.create({
      data: {
        token: tokens.refreshToken,
        type: 'REFRESH',
        userId: user.id,
        expiresAt,
      },
    });

    return tokens;
  }

  // Logout
  async logout(userId: string, refreshToken?: string): Promise<void> {
    // Revoke refresh token if provided
    if (refreshToken) {
      await prisma.token.updateMany({
        where: {
          token: refreshToken,
          userId,
        },
        data: { isRevoked: true },
      });
    }

    // Deactivate all sessions
    await prisma.session.updateMany({
      where: { userId },
      data: { isActive: false },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'LOGOUT',
        module: 'auth',
        userId,
      },
    });
  }

  // Change password
  async changePassword(userId: string, data: ChangePasswordInput): Promise<void> {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify current password
    const isPasswordValid = await this.comparePassword(
      data.currentPassword,
      user.password
    );

    if (!isPasswordValid) {
      throw new BadRequestError('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await this.hashPassword(data.newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        passwordChangedAt: new Date(),
      },
    });

    // Revoke all refresh tokens
    await prisma.token.updateMany({
      where: { userId, type: 'REFRESH' },
      data: { isRevoked: true },
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        action: 'CHANGE_PASSWORD',
        module: 'auth',
        userId,
      },
    });
  }

  // Get current user profile
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        employeeCode: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        displayName: true,
        avatar: true,
        gender: true,
        dateOfBirth: true,
        address: true,
        city: true,
        state: true,
        pincode: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            code: true,
            name: true,
            permissions: {
              select: {
                permission: {
                  select: { code: true, name: true, module: true },
                },
                canCreate: true,
                canRead: true,
                canUpdate: true,
                canDelete: true,
                canExport: true,
                canApprove: true,
              },
            },
          },
        },
        organization: {
          select: { id: true, code: true, name: true },
        },
        branch: {
          select: { id: true, code: true, name: true },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }
}

export const authService = new AuthService();
export default authService;
