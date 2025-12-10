import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // Generate SKU: 3 huruf prefix kategori + nomor urut 4 digit
  private async generateSku(categoryId: number): Promise<string> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    const prefixBase = category ? category.name : 'GEN';
    const prefix = prefixBase.slice(0, 3).toUpperCase();

    const count = await this.prisma.product.count({ where: { categoryId } });
    const number = (count + 1).toString().padStart(4, '0');

    return `${prefix}-${number}`;
  }

  // Create new product
  async create(dto: CreateProductDto) {
    const sku = await this.generateSku(dto.categoryId);

    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        brand: dto.brand,
        price: dto.price,
        stock: dto.stock,
        categoryId: dto.categoryId,
        sku,
      },
    });
  }

  // Get all products with filtering, search, sort, and pagination
  async findAll(query: any) {
    const {
      search,
      categoryId,
      brand,
      minPrice,
      maxPrice,
      page = 1,
      limit = 12,
      sort,
    } = query;

    const where: any = {};
    where.isAvailable = true; // only show available products

    // Full-text search
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { brand: { contains: search } },
      ];
    }

    // Filters
    if (categoryId) where.categoryId = Number(categoryId);
    if (brand) where.brand = brand;

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }

    // Sorting options
    let orderBy: any = { id: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'name_asc') orderBy = { name: 'asc' };

    // Pagination + count using transaction
    const [products, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        take: Number(limit),
        skip: (Number(page) - 1) * Number(limit),
        include: { category: true, images: true },
        orderBy,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  // Get all unique brands
  async getBrands() {
    const products = await this.prisma.product.findMany({
      distinct: ['brand'],
      select: { brand: true },
      where: { brand: { not: null } },
    });
    return products.map((p) => p.brand);
  }

  // Find product by ID
  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, images: true },
    });

    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  // Update product
  async update(id: number, dto: UpdateProductDto) {
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  // Delete product
  async remove(id: number) {
    const product = await this.prisma.product.findUnique({ where: { id } });

    if (!product) throw new NotFoundException('Product not found');

    return this.prisma.product.delete({
      where: { id },
    });
  }

  // Add image to product
  async addImage(productId: number, filename: string) {
    return this.prisma.productImage.create({
      data: { productId, url: filename },
    });
  }

  // Remove product image
  async removeImage(imageId: number) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) throw new NotFoundException('Image not found');

    return this.prisma.productImage.delete({
      where: { id: imageId },
    });
  }
}
