import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('cart')
@UseGuards(JwtAuthGuard) // all cart routes require login
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Req() req: any) {
    const user = req.user; // get logged-in user
    return this.cartService.getCart(user.id); // fetch user's cart
  }

  @Post()
  addToCart(@Req() req: any, @Body() dto: AddToCartDto) {
    const user = req.user;
    return this.cartService.addToCart(user.id, dto); // add item to cart
  }

  @Patch(':id')
  updateItem(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateCartDto,
  ) {
    const user = req.user;
    return this.cartService.updateItem(user.id, Number(id), dto); // update quantity
  }

  @Delete(':id')
  removeItem(@Req() req: any, @Param('id') id: string) {
    const user = req.user;
    return this.cartService.removeItem(user.id, Number(id)); // remove one cart item
  }

  @Delete()
  clearCart(@Req() req: any) {
    const user = req.user;
    return this.cartService.clearCart(user.id); // clear entire cart
  }
}
