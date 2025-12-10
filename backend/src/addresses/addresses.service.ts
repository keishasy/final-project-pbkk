import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressesService {
  constructor(private prisma: PrismaService) {}

  // Get all addresses for a user (latest first)
  findMyAddresses(userId: number) {
    return this.prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Create a new address for the user
  async create(userId: number, dto: CreateAddressDto) {
    return this.prisma.address.create({
      data: {
        userId,
        recipientName: dto.recipientName,
        phone: dto.phone,
        fullAddress: dto.fullAddress,
        label: dto.label,
      },
    });
  }

  // Update an existing address (only if it belongs to the user)
  async update(userId: number, id: number, dto: UpdateAddressDto) {
    const address = await this.prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    if (address.userId !== userId) {
      throw new ForbiddenException('You cannot modify this address');
    }

    return this.prisma.address.update({
      where: { id },
      data: {
        ...dto,
      },
    });
  }

  // Delete an address (only if it belongs to the user)
  async remove(userId: number, id: number) {
    const address = await this.prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    if (address.userId !== userId) {
      throw new ForbiddenException('You cannot delete this address');
    }

    await this.prisma.address.delete({
      where: { id },
    });

    return { message: 'Address deleted successfully' };
  }
}
