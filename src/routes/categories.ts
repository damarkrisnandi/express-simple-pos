import { Router, Response, NextFunction } from 'express';
import { categorySchema } from '../schemas/validation';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import prisma from '../lib/prisma';

const router = Router();

// Get all categories
router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
});

// Get category by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
      include: {
        products: true,
        _count: {
          select: { products: true }
        }
      }
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    next(error);
  }
});

// Create category (Admin only)
router.post('/', authenticate, authorize(['ADMIN']), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const validatedData = categorySchema.parse(req.body);

    const existingCategory = await prisma.category.findUnique({
      where: { name: validatedData.name }
    });

    if (existingCategory) {
      throw new AppError('Category with this name already exists', 409);
    }

    const category = await prisma.category.create({
      data: validatedData
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category
    });
  } catch (error) {
    next(error);
  }
});

// Update category (Admin only)
router.put('/:id', authenticate, authorize(['ADMIN']), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const validatedData = categorySchema.parse(req.body);

    const category = await prisma.category.findUnique({
      where: { id: req.params.id }
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    // Check if name is being changed and if it conflicts
    if (validatedData.name !== category.name) {
      const existingCategory = await prisma.category.findUnique({
        where: { name: validatedData.name }
      });

      if (existingCategory) {
        throw new AppError('Category with this name already exists', 409);
      }
    }

    const updatedCategory = await prisma.category.update({
      where: { id: req.params.id },
      data: validatedData
    });

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    next(error);
  }
});

// Delete category (Admin only)
router.delete('/:id', authenticate, authorize(['ADMIN']), async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { products: true } } }
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    if (category._count.products > 0) {
      throw new AppError('Cannot delete category with existing products', 400);
    }

    await prisma.category.delete({
      where: { id: req.params.id }
    });

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
