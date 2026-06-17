import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare } from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';

import { PrismaService } from '../../database/prisma.service';
import { AdminLoginDto } from './dto/admin-login.dto';
import {
  AdminLoginResponseDto,
  AdminProfileDto,
} from './dto/admin-auth-response.dto';

type AdminRecord = {
  id: string;
  email: string;
  name: string | null;
  password: string;
  role: string;
};

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: AdminLoginDto): Promise<AdminLoginResponseDto> {
    const admin = await this.prisma.admin.findUnique({
      where: { email: dto.email },
    });

    if (!admin) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await compare(dto.password, admin.password);

    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      token: this.signToken(admin),
      admin: this.toProfile(admin),
    };
  }

  toProfile(admin: AdminRecord): AdminProfileDto {
    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  }

  private signToken(admin: AdminRecord) {
    const options: SignOptions = {
      expiresIn: (this.configService.get<string>('auth.adminJwtExpiresIn') ??
        '7d') as SignOptions['expiresIn'],
    };

    return sign(
      {
        sub: admin.id,
        email: admin.email,
        role: admin.role,
      },
      this.configService.get<string>('auth.adminJwtSecret') ?? 'change_me',
      options,
    );
  }
}
