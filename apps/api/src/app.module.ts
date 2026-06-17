import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { configuration } from './config/configuration';
import { validateEnvironment } from './config/env.validation';
import { PrismaModule } from './database/prisma.module';
import { HealthModule } from './health/health.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { TagsModule } from './modules/tags/tags.module';
import { ToolsModule } from './modules/tools/tools.module';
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
    CategoriesModule,
    TagsModule,
    ToolsModule,
  ],
})
export class AppModule {}
