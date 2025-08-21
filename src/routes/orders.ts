import { Router, Response, NextFunction } from 'express';
import { orderSchema, updateOrderStatusSchema } from '../schemas/validation';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import prisma from '../lib/prisma';

const router = Router();

// Get all orders
router.get('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, page = '1', limit = '10', userId } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    // Non-admin users can only see their own orders
    if (req.user?.role !== 'ADMIN') {
      where.userId = req.user?.id;
    } else if (userId) {
      where.userId = userId;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: {
            select: { id: true, username: true, email: true }
          },
          orderItems: {
            include: {
              product: {
                select: { id: true, name: true, price: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum
      }),
      prisma.order.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get order by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: { id: true, username: true, email: true }
        },
        orderItems: {
          include: {
            product: {
              select: { id: true, name: true, price: true }
            }
          }
        }
      }
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Non-admin users can only see their own orders
    if (req.user?.role !== 'ADMIN' && order.userId !== req.user?.id) {
      throw new AppError('Access denied', 403);
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
});

// Create order
router.post('/', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const validatedData = orderSchema.parse(req.body);

    // Start transaction
    const result = await prisma.$transaction(async (tx) => {
      let total = 0;
      const orderItems = [];

      // Validate products and calculate total
      for (const item of validatedData.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        });

        if (!product) {
          throw new AppError(`Product with ID ${item.productId} not found`, 404);
        }

        if (product.stock < item.quantity) {
          throw new AppError(`Insufficient stock for product ${product.name}`, 400);
        }

        const itemTotal = product.price * item.quantity;
        total += itemTotal;

        orderItems.push({
          productId: item.productId,
          quantity: item.quantity,
          price: product.price
        });

        // Update product stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      // Create order
      const order = await tx.order.create({
        data: {
          userId: req.user!.id,
          total,
          orderItems: {
            create: orderItems
          }
        },
        include: {
          user: {
            select: { id: true, username: true, email: true }
          },
          orderItems: {
            include: {
              product: {
                select: { id: true, name: true, price: true }
              }
            }
          }
        }
      });

      return order;
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

// Update order status
router.patch('/:id/status', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const validatedData = updateOrderStatusSchema.parse(req.body);

    const order = await prisma.order.findUnique({
      where: { id: req.params.id }
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Only admin or the order owner can update status
    if (req.user?.role !== 'ADMIN' && order.userId !== req.user?.id) {
      throw new AppError('Access denied', 403);
    }

    const updatedOrder = await prisma.order.update({
      where: { id: req.params.id },
      data: { status: validatedData.status },
      include: {
        user: {
          select: { id: true, username: true, email: true }
        },
        orderItems: {
          include: {
            product: {
              select: { id: true, name: true, price: true }
            }
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
});

// Cancel order
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { orderItems: true }
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Only admin or the order owner can cancel
    if (req.user?.role !== 'ADMIN' && order.userId !== req.user?.id) {
      throw new AppError('Access denied', 403);
    }

    if (order.status === 'COMPLETED') {
      throw new AppError('Cannot cancel completed order', 400);
    }

    if (order.status === 'CANCELLED') {
      throw new AppError('Order is already cancelled', 400);
    }

    // Restore stock and cancel order in transaction
    await prisma.$transaction(async (tx) => {
      // Restore stock
      for (const item of order.orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity
            }
          }
        });
      }

      // Update order status
      await tx.order.update({
        where: { id: req.params.id },
        data: { status: 'CANCELLED' }
      });
    });

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
