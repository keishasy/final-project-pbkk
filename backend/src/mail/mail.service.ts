import { MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private mailerService: MailerService) {}

  // Send order confirmation email to customer
  async sendOrderConfirmation(customerEmail: string, order: any) {
    const url = `http://localhost:3001/orders`;

    this.mailerService
      .sendMail({
        to: customerEmail,
        subject: `Order Confirmation - #${order.orderNumber}`,
        template: './order-confirmation',
        context: {
          name: order.user.name,
          orderNumber: order.orderNumber,
          total: this.formatCurrency(Number(order.totalPrice)),
          url,
        },
      })
      .then(() =>
        this.logger.log(`Email konfirmasi dikirim ke ${customerEmail}`),
      )
      .catch((err) =>
        this.logger.error('Failed to send order confirmation', err),
      );
  }

  // Send status update email to customer
  async sendOrderStatusUpdate(customerEmail: string, order: any) {
    const url = `http://localhost:3001/orders`;

    this.mailerService
      .sendMail({
        to: customerEmail,
        subject: `Order Update: Your order is ${order.status}`,
        template: './order-status',
        context: {
          name: order.user.name,
          orderNumber: order.orderNumber,
          status: order.status.toUpperCase(),
          url,
        },
      })
      .then(() =>
        this.logger.log(`Email update status dikirim ke ${customerEmail}`),
      )
      .catch((err) =>
        this.logger.error('Failed to send order status update', err),
      );
  }

  // Notify admin that a new order has been placed
  async sendNewOrderAlertToSeller(order: any) {
    const adminEmail = 'keishasyabilla2005@gmail.com';
    const url = `http://localhost:3001/admin/orders`;

    this.mailerService
      .sendMail({
        to: adminEmail,
        subject: `[New Order] #${order.orderNumber} Received!`,
        template: './new-order-admin',
        context: {
          orderNumber: order.orderNumber,
          customerName: order.user.name,
          total: this.formatCurrency(Number(order.totalPrice)),
          url,
        },
      })
      .then(() => this.logger.log(`Alert order baru dikirim ke Admin`))
      .catch((err) => this.logger.error('Failed to send new order alert', err));
  }

  // Notify admin about low stock products
  async sendLowStockAlert(lowStockProducts: any[]) {
    if (lowStockProducts.length === 0) return;

    const adminEmail = 'keishasyabilla2005@gmail.com';
    const url = `http://localhost:3001/admin/products`;

    this.mailerService
      .sendMail({
        to: adminEmail,
        subject: `⚠️ Low Stock Alert - ${lowStockProducts.length} Items`,
        template: './low-stock',
        context: {
          products: lowStockProducts,
          url,
        },
      })
      .then(() => this.logger.log(`Alert stok menipis dikirim ke Admin`))
      .catch((err) => this.logger.error('Failed to send low stock alert', err));
  }

  // Send cancellation email to customer
  async sendOrderCancellation(customerEmail: string, order: any) {
    const url = `http://localhost:3001/orders`;

    await this.mailerService.sendMail({
      to: customerEmail,
      subject: `Order Cancelled - #${order.orderNumber}`,
      template: './order-cancellation',
      context: {
        name: order.user.name,
        orderNumber: order.orderNumber,
        url,
      },
    });

    this.logger.log(`Email pembatalan dikirim ke ${customerEmail}`);
  }

  // Notify admin when an order is cancelled
  async sendOrderCancelledAlertToAdmin(order: any) {
    const adminEmail = 'keishasyabilla2005@gmail.com';

    await this.mailerService.sendMail({
      to: adminEmail,
      subject: `[CANCELLED] Order #${order.orderNumber} has been cancelled`,
      template: './order-cancelled-admin',
      context: {
        orderNumber: order.orderNumber,
        customerName: order.user.name,
        total: this.formatCurrency(order.totalPrice),
      },
    });

    this.logger.log(`Alert pembatalan dikirim ke Admin`);
  }

  // Format number as IDR currency
  private formatCurrency(value: number) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(value);
  }

  getEmailLogs() {
    return [];
  }
}
