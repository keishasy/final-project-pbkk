import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  getSummary(@Query() query: any) {
    return this.dashboardService.getSummary(query);
  }

  @Get('top-products')
  getTopProducts(@Query() query: any) {
    return this.dashboardService.getTopProducts(query);
  }

  @Get('low-stock')
  getLowStock(@Query() query: any) {
    return this.dashboardService.getLowStock(query);
  }

  @Get('order-status')
  getOrderStatus() {
    return this.dashboardService.getOrderStatusBreakdown();
  }
}
