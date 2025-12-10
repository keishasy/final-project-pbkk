import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    // Check if category name already exists
    const exists = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });

    if (exists) throw new BadRequestException('Category already exists');

    // Create new category
    return this.prisma.category.create({
      data: {
        name: dto.name,
      },
    });
  }

  async findAll() {
    // Get all categories ordered by ID
    return this.prisma.category.findMany({
      orderBy: { id: 'asc' },
    });
  }
}
