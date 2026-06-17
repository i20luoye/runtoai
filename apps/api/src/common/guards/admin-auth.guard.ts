import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verify } from 'jsonwebtoken';

import type { CurrentAdminPayload } from '../decorators/current-admin.decorator';
import { PrismaService } from '../../database/prisma.service';

type RequestWithHeaders = {
  headers: {
    authorization?: string;
  };
  admin?: CurrentAdminPayload;
};

type AdminJwtPayload = {
  sub: string;
  email: string;
  role: string;
};

@Injectable()
export class AdminAuthGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithHeaders>();
    const token = this.extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Admin token is required');
    }

    let payload: AdminJwtPayload;

    try {
      payload = verify(
        token,
        this.configService.get<string>('auth.adminJwtSecret') ?? 'change_me',
      ) as AdminJwtPayload;
    } catch {
      throw new UnauthorizedException('Invalid admin token');
    }

    const admin = await this.prisma.admin.findUnique({
      where: { id: payload.sub },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid admin token');
    }

    request.admin = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    return true;
  }

  private extractBearerToken(authorization?: string) {
    if (!authorization?.startsWith('Bearer ')) {
      return null;
    }

    return authorization.slice('Bearer '.length).trim();
  }
}
