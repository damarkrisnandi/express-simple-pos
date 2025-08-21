import { Router, Request, Response, NextFunction } from 'express';
import { registerSchema, loginSchema } from '../schemas/validation';
import { hashPassword, comparePasswords, generateToken } from '../lib/auth';
import { AppError } from '../middleware/errorHandler';
import prisma from '../lib/prisma';

const router = Router();

// Register
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { username: validatedData.username }
        ]
      }
    });

    if (existingUser) {
      throw new AppError('User already exists with this email or username', 409);
    }

    // Hash password
    const hashedPassword = await hashPassword(validatedData.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        username: validatedData.username,
        password: hashedPassword,
        role: validatedData.role || 'CASHIER'
      },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true
      }
    });

    // Generate token
    const token = generateToken(user.id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user, token }
    });
  } catch (error) {
    next(error);
  }
});

// Login
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    console.log('🔐 Login attempt:', { email: req.body.email, timestamp: new Date().toISOString() });

    const validatedData = loginSchema.parse(req.body);
    console.log('✅ Validation passed for:', validatedData.email);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email }
    });

    if (!user) {
      console.log('❌ User not found:', validatedData.email);
      throw new AppError('Invalid credentials', 401);
    }

    console.log('✅ User found:', { id: user.id, email: user.email, role: user.role });

    // Check password
    const isPasswordValid = await comparePasswords(validatedData.password, user.password);
    if (!isPasswordValid) {
      console.log('❌ Password invalid for user:', validatedData.email);
      throw new AppError('Invalid credentials', 401);
    }

    console.log('✅ Password valid for user:', validatedData.email);

    // Generate token
    const token = generateToken(user.id);
    console.log('✅ Token generated for user:', user.id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          role: user.role
        },
        token
      }
    });

    console.log('✅ Login response sent successfully for:', validatedData.email);
  } catch (error) {
    console.log('❌ Login error:', error);
    next(error);
  }
});

export default router;
