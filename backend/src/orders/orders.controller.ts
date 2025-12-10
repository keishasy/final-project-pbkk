import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller('orders')
@UseGuards(JwtAuthGuard) // all order routes require login
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  checkout(@Req() req: any, @Body() dto: CreateOrderDto) {
    const user = req.user;
    return this.ordersService.checkout(user.id, dto); // create order from cart
  }

  @Get('me')
  getMyOrders(@Req() req: any, @Query() query: any) {
    const user = req.user;
    return this.ordersService.getMyOrders(user.id, query); // list user's orders
  }

  @Get(':id')
  getOrderDetail(@Req() req: any, @Param('id') id: string) {
    const user = req.user;
    return this.ordersService.getOrderDetail(Number(id), user.id, user.role); // order detail
  }

  @Patch(':id/delivered')
  markDelivered(@Req() req: any, @Param('id') id: string) {
    const user = req.user;
    return this.ordersService.markOrderDelivered(user.id, Number(id)); // user confirms delivery
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Get('admin/all')
  getAllOrdersForAdmin(@Query() query: any) {
    return this.ordersService.getAllOrdersForAdmin(query); // admin views all orders
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch('admin/:id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(Number(id), dto); // admin updates status
  }

  @Patch(':id/cancel')
  cancelMyOrder(@Req() req: any, @Param('id') id: string) {
    const user = req.user;
    return this.ordersService.cancelOrder(user.id, Number(id), user.role); // cancel order for user/admin
  }
}
