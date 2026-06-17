import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type AdminRole = 'super_admin' | 'admin' | 'editor' | 'reviewer';

export const Roles = (...roles: AdminRole[]) => SetMetadata(ROLES_KEY, roles);
