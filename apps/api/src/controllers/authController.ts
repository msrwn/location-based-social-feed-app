import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { hashPassword, comparePassword, generateTokens, verifyToken } from '../utils/auth';
import { signupSchema, loginSchema, refreshTokenSchema } from '../schemas/auth';
import { ErrorCode } from '@lsf/types';

export const signup = async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body);

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { username: validatedData.username }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        code: ErrorCode.BAD_REQUEST,
        message: 'Email or username already taken'
      });
    }

    const hashedPassword = await hashPassword(validatedData.password);

    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        username: validatedData.username,
        password: hashedPassword,
      }
    });

    const tokens = generateTokens({ userId: user.id, email: user.email });

    return res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        createdAt: user.createdAt,
      },
      ...tokens
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Invalid input data',
        errors: error.errors
      });
    }
    return res.status(500).json({
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Internal server error'
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validatedData.email }
    });

    if (!user || !(await comparePassword(validatedData.password, user.password))) {
      return res.status(401).json({
        code: ErrorCode.UNAUTHORIZED,
        message: 'Invalid email or password'
      });
    }

    const tokens = generateTokens({ userId: user.id, email: user.email });

    return res.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        createdAt: user.createdAt,
      },
      ...tokens
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        code: ErrorCode.VALIDATION_ERROR,
        message: 'Invalid input data'
      });
    }
    return res.status(500).json({
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      message: 'Internal server error'
    });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    const payload = verifyToken(refreshToken);

    // We can also check if the user still exists or if the token is blacklisted
    const user = await prisma.user.findUnique({
      where: { id: payload.userId }
    });

    if (!user) {
      return res.status(401).json({
        code: ErrorCode.UNAUTHORIZED,
        message: 'User no longer exists'
      });
    }

    const tokens = generateTokens({ userId: user.id, email: user.email });
    return res.json(tokens);
  } catch (error: any) {
    return res.status(401).json({
      code: ErrorCode.UNAUTHORIZED,
      message: 'Invalid or expired refresh token'
    });
  }
};

export const getMe = async (req: Request, res: Response) => {
  // User will be attached by auth middleware
  const user = (req as any).user;

  if (!user) {
    return res.status(404).json({
      code: ErrorCode.NOT_FOUND,
      message: 'User not found'
    });
  }

  return res.json({
    id: user.id,
    email: user.email,
    username: user.username,
    createdAt: user.createdAt
  });
};
