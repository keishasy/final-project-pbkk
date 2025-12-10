import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  // Decide date range: use query or default last 30 days
  private getDateRange(query: any) {
    const { fromDate, toDate } = query;

    if (fromDate || toDate) {
      return {
        from: fromDate ? new Date(fromDate) : undefined,
        to: toDate ? new Date(toDate) : undefined,
      };
    }

    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - 30);

    return { from, to };
  }

  // Summary: total revenue, total orders, and daily trend
  async getSummary(query: any = {}) {
    const { from, to } = this.getDateRange(query);

    const whereCondition = {
      createdAt: { gte: from, lte: to },
      status: { not: 'cancelled' as const },
    };

    const summaryData = await this.prisma.order.aggregate({
      _sum: { totalPrice: true },
      _count: { id: true },
      where: whereCondition,
    });

    const totalRevenue = Number(summaryData._sum.totalPrice || 0);
    const totalOrders = summaryData._count.id;

    const orders = await this.prisma.order.findMany({
      where: whereCondition,
      orderBy: { createdAt: 'asc' },
    });

    const trendMap: Record<string, { revenue: number; orders: number }> = {};

    // Build daily revenue + order count
    for (const o of orders) {
      const d = new Date(o.createdAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'Asia/Jakarta',
      });

      if (!trendMap[d]) {
        trendMap[d] = { revenue: 0, orders: 0 };
      }
      trendMap[d].revenue += Number(o.totalPrice);
      trendMap[d].orders += 1;
    }

    const trend = Object.entries(trendMap).map(([date, v]) => ({
      date,
      revenue: v.revenue,
      orders: v.orders,
    }));

    return {
      stats: {
        totalRevenue,
        totalOrders,
      },
      trend,
    };
  }

  // Top products based on quantity sold in a period
  async getTopProducts(query: any = {}) {
    const { from, to } = this.getDateRange(query);
    const limit = query.limit ? Number(query.limit) : 5;

    const items = await this.prisma.orderItem.findMany({
      where: {
        order: {
          createdAt: { gte: from, lte: to },
          status: { not: 'cancelled' as const },
        },
      },
      include: {
        product: {
          include: { images: true },
        },
      },
    });

    const map: Record<number, any> = {};

    for (const item of items) {
      if (!item.product) continue;

      if (!map[item.productId]) {
        map[item.productId] = {
          id: item.productId,
          name: item.product.name,
          price: Number(item.product.price),
          images: item.product.images,
          _count: { orderItems: 0 },
        };
      }

      map[item.productId]._count.orderItems += item.quantity;
    }

    const list = Object.values(map).sort(
      (a, b) => b._count.orderItems - a._count.orderItems,
    );

    return list.slice(0, limit);
  }

  // Products with low stock (for restock alert)
  async getLowStock(query: any = {}) {
    const threshold = query.threshold ? Number(query.threshold) : 10;

    return this.prisma.product.findMany({
      where: { stock: { lte: threshold } },
      include: { images: true },
      orderBy: { stock: 'asc' },
      take: 5,
    });
  }

  // Breakdown of orders by status (for charts)
  async getOrderStatusBreakdown() {
    const orders = await this.prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    return orders.map((o) => ({
      name: o.status.charAt(0).toUpperCase() + o.status.slice(1),
      count: o._count.status,
    }));
  }
}
