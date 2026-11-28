import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { PrismaService } from '../../../database/prisma.service.js';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authorization = request.headers.authorization;

    const hasToken = authorization?.split(' ')[1];

    if (!authorization.startWIth('Bearer') || !hasToken) {
      throw new UnauthorizedException('your not authenticated');
    }

    try {
      const payload = await this.jwtService.verifyAsync(hasToken, {
        secret: process.env.JWT_SECRET_KEY,
      });

      if (typeof payload.sub !== 'string') {
        throw new UnauthorizedException('your not authenticated');
      }

      request.userId = payload.sub;

      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
