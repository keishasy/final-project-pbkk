import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  // Build a readable order number based on ID and year
  private buildOrderNumber(orderId: number, createdAt: Date): string {
    const year = createdAt.getFullYear();
    const idPart = orderId.toString().padStart(6, '0');
    return `ORD-${year}-${idPart}`;
  }

  // Create an order from the user's cart (checkout flow)
  async checkout(userId: number, dto: CreateOrderDto) {
    const cartItems = await this.prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (!cartItems.length) {
      throw new BadRequestException('Cart is empty');
    }

    let total = 0;

    // Validate stock and calculate total price
    for (const item of cartItems) {
      if (!item.product) {
        throw new BadRequestException('Product not found in cart');
      }

      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product: ${item.product.name}`,
        );
      }

      total += Number(item.product.price) * item.quantity;
    }

    // Use transaction for creating order, items, updating stock, and clearing cart
    const createdOrder = await this.prisma.$transaction(async (tx) => {
      const tempOrderNumber = `TEMP-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;

      const order = await tx.order.create({
        data: {
          userId,
          address: dto.address,
          totalPrice: total,
          status: 'pending',
          orderNumber: tempOrderNumber,
        },
      });

      await tx.orderItem.createMany({
        data: cartItems.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.product.price,
        })),
      });

      // Decrease stock for each product
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: item.product.stock - item.quantity,
            isAvailable: item.product.stock - item.quantity > 0,
          },
        });
      }

      // Clear user's cart
      await tx.cartItem.deleteMany({
        where: { userId },
      });

      return order;
    });

    const orderNumber = this.buildOrderNumber(
      createdOrder.id,
      createdOrder.createdAt,
    );

    const savedOrder = await this.prisma.order.update({
      where: { id: createdOrder.id },
      data: { orderNumber },
    });

    const fullOrder = await this.prisma.order.findUnique({
      where: { id: savedOrder.id },
      include: {
        user: true,
        items: {
          include: { product: true },
        },
      },
    });

    if (!fullOrder) {
      throw new NotFoundException('Order not found after creation');
    }

    // Send email notifications
    await this.mailService.sendOrderConfirmation(fullOrder.user.email, {
      ...fullOrder,
      orderNumber,
    });

    await this.mailService.sendNewOrderAlertToSeller({
      ...fullOrder,
      orderNumber,
    });

    const lowStockProducts = fullOrder.items
      .map((i) => i.product)
      .filter((p) => p.stock <= 10);

    await this.mailService.sendLowStockAlert(lowStockProducts);

    return {
      message: 'Order created successfully',
      orderId: savedOrder.id,
      orderNumber,
      totalPrice: total,
      status: savedOrder.status,
    };
  }

  // Get current user's orders with optional filters
  async getMyOrders(userId: number, query: any) {
    const { page = 1, limit = 10, status, fromDate, toDate } = query;

    if (!userId) {
      return { data: [], page: 1, limit: 10, total: 0 };
    }

    const where: any = {
      userId,
      status: status || undefined,
      createdAt: undefined,
    };

    if (fromDate || toDate) {
      where.createdAt = {
        gte: fromDate ? new Date(fromDate) : undefined,
        lte: toDate ? new Date(toDate) : undefined,
      };
    }

    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        take: Number(limit),
        skip: (Number(page) - 1) * Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                include: { images: true },
              },
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    const mapped = orders.map((order) => ({
      ...order,
      orderNumber:
        order.orderNumber || this.buildOrderNumber(order.id, order.createdAt),
    }));

    return {
      data: mapped,
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  // Get order detail; only owner or admin can see it
  async getOrderDetail(id: number, userId: number, role: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: true,
        items: {
          include: { product: { include: { images: true } } },
        },
      },
    });

    if (!order) throw new NotFoundException('Order not found');

    if (role !== 'admin' && order.userId !== userId) {
      throw new ForbiddenException('You do not have access to this order.');
    }

    const orderNumber =
      order.orderNumber || this.buildOrderNumber(order.id, order.createdAt);

    return {
      ...order,
      orderNumber,
    };
  }

  // Admin: get all orders with filters
  async getAllOrdersForAdmin(query: any) {
    const { page = 1, limit = 10, status, fromDate, toDate } = query;

    const where: any = {
      status: status || undefined,
      createdAt: undefined,
    };

    if (fromDate || toDate) {
      where.createdAt = {
        gte: fromDate ? new Date(fromDate) : undefined,
        lte: toDate ? new Date(toDate) : undefined,
      };
    }

    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        take: Number(limit),
        skip: (Number(page) - 1) * Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          user: true,
          items: { include: { product: true } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    const mapped = orders.map((order) => ({
      ...order,
      orderNumber:
        order.orderNumber || this.buildOrderNumber(order.id, order.createdAt),
    }));

    return {
      data: mapped,
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  // Admin: update order status and notify user
  async updateOrderStatus(id: number, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updated = await this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
    });

    const orderNumber =
      updated.orderNumber ||
      this.buildOrderNumber(updated.id, updated.createdAt);

    const fullOrder = await this.prisma.order.findUnique({
      where: { id: updated.id },
      include: { user: true },
    });

    if (fullOrder?.user?.email) {
      await this.mailService.sendOrderStatusUpdate(fullOrder.user.email, {
        ...fullOrder,
        orderNumber,
      });
    }

    return {
      message: 'Order status updated',
      orderId: updated.id,
      orderNumber,
      status: updated.status,
    };
  }

  // Customer: mark an order as delivered
  async markOrderDelivered(userId: number, orderId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order || order.userId !== userId) {
      throw new NotFoundException('Order not found or access denied.');
    }

    if (order.status !== 'shipped') {
      throw new BadRequestException(
        'Order status must be shipped to be marked as delivered.',
      );
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { status: 'delivered' },
    });

    const orderNumber =
      updated.orderNumber ||
      this.buildOrderNumber(updated.id, updated.createdAt);

    return {
      message: 'Order marked as delivered successfully.',
      orderId: updated.id,
      orderNumber,
      status: updated.status,
    };
  }

  // Customer or admin: cancel an order (only if pending)
  async cancelOrder(userId: number, orderId: number, role: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const isAdmin = role === 'admin';
    if (!isAdmin && order.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to cancel this order.',
      );
    }

    if (order.status !== 'pending') {
      throw new BadRequestException('Only pending orders can be cancelled');
    }

    // Use transaction: restore stock + update order status
    const updated = await this.prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            isAvailable: true,
          },
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status: 'cancelled' },
      });
    });

    const orderNumber = this.buildOrderNumber(updated.id, updated.createdAt);

    const fullOrder = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (fullOrder) {
      await this.mailService.sendOrderCancellation(fullOrder.user.email, {
        ...fullOrder,
        orderNumber,
      });

      if (!isAdmin) {
        await this.mailService.sendOrderCancelledAlertToAdmin({
          ...fullOrder,
          orderNumber,
        });
      }
    }

    return {
      message: 'Order cancelled',
      orderId: updated.id,
      orderNumber,
      status: updated.status,
    };
  }
}
