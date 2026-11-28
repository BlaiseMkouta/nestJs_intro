import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { RegisterDto } from './dtos/register.dto.js';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dtos/login.dto.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(data: RegisterDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exist');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash,
      },
    });

    return { message: 'user created successfully' };
  }

  async login(data: LoginDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: { email: data.email },
    });

    if (!existingUser) {
      throw new UnauthorizedException(' incorrect email or [password');
    }

    const validPassword = await bcrypt.compare(
      data.password,
      existingUser.passwordHash,
    );

    if (!validPassword) {
      throw new UnauthorizedException(' incorrect email or [password');
    }

    // construire les token
    const accessToken = await this.jwtService.signAsync(
      {
        sub: existingUser.id,
      },
      {
        secret: process.env.JWT_SECRET_KEY,
        expiresIn: '15m',
      },
    );

    return {
      access_token: accessToken,
      name: existingUser.name,
      email: existingUser.email,
    };
  }
}
