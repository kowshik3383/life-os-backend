import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '@shared/lib/prisma';
import { SECURITY_CONFIG, JWT_CONFIG, ERROR_CODES, SUCCESS_MESSAGES } from '@shared/constants';
import type {
  RegisterInput,
  LoginInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  AuthResponse,
} from './auth.types';

// Custom error class for auth errors
export class AuthError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 401
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

/**
 * Hash password using bcrypt
 */
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SECURITY_CONFIG.BCRYPT_ROUNDS);
}

/**
 * Compare password with hashed password
 */
async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

/**
 * Generate JWT tokens
 */
function generateTokens(userId: string, email: string): {
  accessToken: string;
  refreshToken: string;
} {
  const accessToken = jwt.sign(
    { userId, email },
    process.env.JWT_SECRET as string,
    { expiresIn: JWT_CONFIG.ACCESS_TOKEN_EXPIRES_IN } as jwt.SignOptions
  );

  const refreshToken = jwt.sign(
    { userId, email },
    process.env.JWT_REFRESH_SECRET as string,
    { expiresIn: JWT_CONFIG.REFRESH_TOKEN_EXPIRES_IN } as jwt.SignOptions
  );

  return { accessToken, refreshToken };
}

/**
 * Generate a secure random token for password reset
 */
function generateResetToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Register a new user
 */
export async function registerUser(data: RegisterInput): Promise<AuthResponse> {
  const { email, password, firstName, lastName } = data;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AuthError(
      ERROR_CODES.AUTH_EMAIL_EXISTS,
      'A user with this email already exists',
      409
    );
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName: firstName || null,
      lastName: lastName || null,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
    },
  });

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user.id, user.email);

  return {
    user,
    tokens: { accessToken, refreshToken },
  };
}

/**
 * Login user
 */
export async function loginUser(data: LoginInput): Promise<AuthResponse> {
  const { email, password } = data;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password: true,
      firstName: true,
      lastName: true,
    },
  });

  if (!user) {
    throw new AuthError(
      ERROR_CODES.AUTH_USER_NOT_FOUND,
      'Invalid email or password',
      401
    );
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new AuthError(
      ERROR_CODES.AUTH_INVALID_CREDENTIALS,
      'Invalid email or password',
      401
    );
  }

  // Generate tokens
  const { accessToken, refreshToken } = generateTokens(user.id, user.email);

  // Remove password from response
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    tokens: { accessToken, refreshToken },
  };
}

/**
 * Initiate forgot password flow
 */
export async function forgotPassword(
  data: ForgotPasswordInput
): Promise<{ message: string }> {
  const { email } = data;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });

  // Even if user doesn't exist, return success message to prevent email enumeration
  if (!user) {
    return { message: SUCCESS_MESSAGES.RESET_EMAIL_SENT };
  }

  // Generate reset token
  const resetToken = generateResetToken();
  const expiresAt = new Date(Date.now() + SECURITY_CONFIG.RESET_TOKEN_EXPIRES_IN);

  // Store token in database
  await prisma.passwordResetToken.create({
    data: {
      token: resetToken,
      userId: user.id,
      expiresAt,
    },
  });

  // Simulate sending email (in production, use a real email service)
  console.log('=== PASSWORD RESET EMAIL ===');
  console.log(`To: ${user.email}`);
  console.log(`Reset Token: ${resetToken}`);
  console.log(`Expires: ${expiresAt.toISOString()}`);
  console.log(`Reset URL: ${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`);
  console.log('===========================');

  return { message: SUCCESS_MESSAGES.RESET_EMAIL_SENT };
}

/**
 * Reset password using token
 */
export async function resetPassword(
  data: ResetPasswordInput
): Promise<{ message: string }> {
  const { token, password } = data;

  // Find valid reset token
  const resetTokenRecord = await prisma.passwordResetToken.findFirst({
    where: {
      token,
      used: false,
      expiresAt: {
        gt: new Date(),
      },
    },
    include: {
      user: {
        select: { id: true, email: true },
      },
    },
  });

  if (!resetTokenRecord) {
    throw new AuthError(
      ERROR_CODES.AUTH_RESET_TOKEN_INVALID,
      'Invalid or expired reset token',
      400
    );
  }

  // Hash new password
  const hashedPassword = await hashPassword(password);

  // Update user password and mark token as used (in a transaction)
  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetTokenRecord.userId },
      data: { password: hashedPassword },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetTokenRecord.id },
      data: { used: true },
    }),
  ]);

  return { message: SUCCESS_MESSAGES.PASSWORD_RESET };
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): { userId: string; email: string } {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
      userId: string;
      email: string;
    };
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AuthError(
        ERROR_CODES.AUTH_TOKEN_EXPIRED,
        'Token has expired',
        401
      );
    }
    throw new AuthError(
      ERROR_CODES.AUTH_TOKEN_INVALID,
      'Invalid token',
      401
    );
  }
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(
  refreshToken: string
): Promise<{ accessToken: string }> {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as {
      userId: string;
      email: string;
    };

    // Verify user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true },
    });

    if (!user) {
      throw new AuthError(
        ERROR_CODES.AUTH_USER_NOT_FOUND,
        'User not found',
        404
      );
    }

    // Generate new access token
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: JWT_CONFIG.ACCESS_TOKEN_EXPIRES_IN } as jwt.SignOptions
    );

    return { accessToken };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AuthError(
        ERROR_CODES.AUTH_TOKEN_EXPIRED,
        'Refresh token has expired',
        401
      );
    }
    throw new AuthError(
      ERROR_CODES.AUTH_TOKEN_INVALID,
      'Invalid refresh token',
      401
    );
  }
}