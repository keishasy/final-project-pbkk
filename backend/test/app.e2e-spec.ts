import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Lumina E2E Flow (Full Coverage)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let httpServer: any;

  let adminToken: string;
  let customerToken: string;
  let productId: number;
  let orderId: number;
  let categoryId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();

    httpServer = app.getHttpServer();
    prisma = app.get(PrismaService);
  });

  const cleanDb = async () => {
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cartItem.deleteMany();
    await prisma.productImage.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.address.deleteMany();
    await prisma.user.deleteMany();
  };

  beforeAll(async () => {
    await cleanDb();
  });

  afterAll(async () => {
    await cleanDb();
    await prisma.$disconnect();
    await app.close();
  });

  describe('Auth Module', () => {
    it('/auth/register (POST) - Register Admin', () => {
      return request(httpServer)
        .post('/auth/register')
        .send({
          name: 'Admin Test',
          email: 'admin@test.com',
          password: 'password123',
        })
        .expect(201);
    });

    it('Manual Update Role Admin', async () => {
      await prisma.user.update({
        where: { email: 'admin@test.com' },
        data: { role: 'admin' },
      });
    });

    it('/auth/login (POST) - Login Admin', async () => {
      const res = await request(httpServer)
        .post('/auth/login')
        .send({ email: 'admin@test.com', password: 'password123' })
        .expect(201);
      adminToken = res.body.access_token;
    });

    it('/auth/register (POST) - Register Customer', () => {
      return request(httpServer)
        .post('/auth/register')
        .send({
          name: 'Customer Test',
          email: 'customer@test.com',
          password: 'password123',
        })
        .expect(201);
    });

    it('/auth/login (POST) - Login Customer', async () => {
      const res = await request(httpServer)
        .post('/auth/login')
        .send({ email: 'customer@test.com', password: 'password123' })
        .expect(201);
      customerToken = res.body.access_token;
    });
  });

  describe('Product Module (Admin)', () => {
    it('/categories (POST) - Create Category', async () => {
      const res = await request(httpServer)
        .post('/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Makeup' })
        .expect(201);
      categoryId = res.body.id;
    });

    it('/products (POST) - Create Product', async () => {
      const res = await request(httpServer)
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Lipstick Merah',
          description: 'Merah merona',
          brand: 'Maybelline',
          price: 50000,
          stock: 100,
          categoryId: categoryId,
        })
        .expect(201);
      productId = res.body.id;
    });

    // Upload Image: Skip jika error, tapi harusnya 201
    it('/products/:id/images (POST) - Upload Image', async () => {
      const buffer = Buffer.from('fake image');
      await request(httpServer)
        .post(`/products/${productId}/images`)
        .set('Authorization', `Bearer ${adminToken}`)
        .attach('image', buffer, 'test.jpg')
        .expect(201);
    });
  });

  describe('Shopping Flow (Customer)', () => {
    it('/cart (POST) - Add to Cart', async () => {
      const res = await request(httpServer)
        .post('/cart')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ productId: productId, quantity: 2 })
        .expect(201);
    });

    it('/addresses (POST) - Add Address', async () => {
      // Coba payload minimalis yang pasti valid
      const payload = {
        recipientName: 'Keisha', // Ganti recipientName kalau DTO mu pake receiver
        phone: '08123456789',
        fullAddress: 'Jl. Mawar No 10',
        isMain: true,
        label: 'Rumah',
      };

      await request(httpServer)
        .post('/addresses')
        .set('Authorization', `Bearer ${customerToken}`)
        .send(payload)
        .expect(201);
    });

    it('/orders/checkout (POST) - Checkout', async () => {
      const res = await request(httpServer)
        .post('/orders/checkout')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          // Kirim string address sesuai service checkout kamu
          address: 'Keisha (08123) - Jl Mawar Surabaya',
        })
        .expect(201); // Harusnya 201 Created

      orderId = res.body.orderId;
    });

    it('/orders/me (GET) - Check My Orders', async () => {
      const res = await request(httpServer)
        .get('/orders/me')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);

      // Handle format { data: [], meta: ... } atau []
      const data = res.body.data || res.body;
      expect(data.length).toBeGreaterThan(0);
    });
  });

  describe('Admin Management', () => {
    it('/orders/admin/all (GET) - View Orders', async () => {
      const res = await request(httpServer)
        .get('/orders/admin/all')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const data = Array.isArray(res.body) ? res.body : res.body.data;
      expect(data.length).toBeGreaterThan(0);
    });

    it('/orders/admin/:id/status (PATCH) - Update Status', async () => {
      // Pastikan orderId ada sebelum update
      if (orderId) {
        await request(httpServer)
          .patch(`/orders/admin/${orderId}/status`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status: 'shipped' })
          .expect(200);
      }
    });

    it('/dashboard/summary (GET)', async () => {
      const res = await request(httpServer)
        .get('/dashboard/summary')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.stats.totalRevenue).toBeGreaterThan(0);
    });

    it('/dashboard/order-status (GET)', async () => {
      const res = await request(httpServer)
        .get('/dashboard/order-status')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      // Cari status 'Shipped' (karena baru diupdate)
      // Gunakan toLowerCase biar aman
      const shipped = res.body.find(
        (s: any) => s.name.toLowerCase() === 'shipped',
      );
      expect(shipped).toBeDefined();
    });
  });
});
