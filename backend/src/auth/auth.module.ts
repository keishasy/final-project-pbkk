import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

@Module({
  imports: [
    PassportModule, // Enable authentication mechanism
    JwtModule.register({
      global: true,
      secret: 'SUPER_SECRET_KEY',
      signOptions: { expiresIn: '7d' }, // Token expiration
    }),
  ],
  controllers: [AuthController], // Routes: /auth/login, /auth/register
  providers: [
    AuthService,
    JwtStrategy, // Validate JWT
    JwtAuthGuard, // Protect routes
    RolesGuard, // Role-based authorization
  ],
  exports: [JwtAuthGuard, RolesGuard], // Allow other modules to use guards
})
export class AuthModule {}
