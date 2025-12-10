import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { GetUser } from 'src/auth/get-user.decorator';

@UseGuards(JwtAuthGuard) // all routes require login
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get('me')
  findMyAddresses(@GetUser('id') userId: number) {
    return this.addressesService.findMyAddresses(userId); // get user's addresses
  }

  @Post()
  create(@GetUser('id') userId: number, @Body() dto: CreateAddressDto) {
    return this.addressesService.create(userId, dto); // create new address
  }

  @Patch(':id')
  update(
    @GetUser('id') userId: number,
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressesService.update(userId, Number(id), dto); // update user address
  }

  @Delete(':id')
  remove(@GetUser('id') userId: number, @Param('id') id: string) {
    return this.addressesService.remove(userId, Number(id)); // delete user address
  }
}
