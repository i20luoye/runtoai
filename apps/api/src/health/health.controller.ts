import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOkResponse({ description: 'API service health status.' })
  getHealth() {
    return this.healthService.getApiHealth();
  }

  @Get('db')
  @ApiOkResponse({ description: 'Database connection health status.' })
  getDatabaseHealth() {
    return this.healthService.getDatabaseHealth();
  }

  @Get('redis')
  @ApiOkResponse({ description: 'Redis connection health status.' })
  getRedisHealth() {
    return this.healthService.getRedisHealth();
  }

  @Get('typesense')
  @ApiOkResponse({ description: 'Typesense connection health status.' })
  getTypesenseHealth() {
    return this.healthService.getTypesenseHealth();
  }
}
