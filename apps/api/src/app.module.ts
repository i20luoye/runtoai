import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { configuration } from './config/configuration';
import { validateEnvironment } from './config/env.validation';
import { PrismaModule } from './database/prisma.module';
import { HealthModule } from './health/health.module';
import { AdminAuthModule } from './modules/admin-auth/admin-auth.module';
import { AiDraftsModule } from './modules/ai-drafts/ai-drafts.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { GeoModule } from './modules/geo/geo.module';
import { SearchModule } from './modules/search/search.module';
import { TagsModule } from './modules/tags/tags.module';
import { ToolsModule } from './modules/tools/tools.module';
import { SubmissionsModule } from './modules/submissions/submissions.module';
import { RedisModule } from './redis/redis.module';
import { TypesenseModule } from './typesense/typesense.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      load: [configuration],
      validate: validateEnvironment,
    }),
    PrismaModule,
    RedisModule,
    TypesenseModule,
    HealthModule,
    AdminAuthModule,
    CategoriesModule,
    GeoModule,
    TagsModule,
    SearchModule,
    ToolsModule,
    SubmissionsModule,
    AiDraftsModule,
  ],
})
export class AppModule {}
