import type { Request, Response, NextFunction } from 'express';
import {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
  getUserStats,
  getUserActivitySummary,
} from './user.service';
import type { ApiResponse, AuthRequest } from '@shared/types';

/**
 * Get user profile
 * GET /user/profile
 */
export async function getProfile(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const profile = await getUserProfile(userId);

    if (!profile) {
      const response: ApiResponse = {
        success: false,
        message: 'User not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<typeof profile> = {
      success: true,
      data: profile,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update user profile
 * PATCH /user/profile
 */
export async function updateProfile(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { firstName, lastName } = req.body;

    const profile = await updateUserProfile(userId, { firstName, lastName });

    const response: ApiResponse<typeof profile> = {
      success: true,
      message: 'Profile updated successfully',
      data: profile,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete user account
 * DELETE /user/account
 */
export async function deleteAccount(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    await deleteUserAccount(userId);

    const response: ApiResponse = {
      success: true,
      message: 'Account deleted successfully',
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get user statistics
 * GET /user/stats
 */
export async function getStats(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const stats = await getUserStats(userId);

    const response: ApiResponse<typeof stats> = {
      success: true,
      data: stats,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get user activity summary
 * GET /user/activity
 */
export async function getActivitySummary(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const activity = await getUserActivitySummary(userId);

    const response: ApiResponse<typeof activity> = {
      success: true,
      data: activity,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}