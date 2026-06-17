import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { ROLES_KEY, type AdminRole } from '../decorators/roles.decorator';
import type { CurrentAdminPayload } from '../decorators/current-admin.decorator';

type RequestWithAdmin = {
  admin?: CurrentAdminPayload;
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<AdminRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithAdmin>();
    const currentRole = request.admin?.role;

    if (!currentRole || !roles.includes(currentRole as AdminRole)) {
      throw new ForbiddenException('Insufficient admin role');
    }

    return true;
  }
}
