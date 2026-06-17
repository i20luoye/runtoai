import { Module } from '@nestjs/common';

import { AdminAuthGuard } from '../../common/guards/admin-auth.guard';
import { AdminAuthController } from './admin-auth.controller';
import { AdminAuthService } from './admin-auth.service';

@Module({
  controllers: [AdminAuthController],
  providers: [AdminAuthService, AdminAuthGuard],
  exports: [AdminAuthGuard],
})
export class AdminAuthModule {}
