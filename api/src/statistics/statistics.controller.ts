import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { StatisticsService } from './statistics.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('statistics')
export class StatisticsController {
  // add here the service
  private readonly statisticsService: StatisticsService;

  constructor(statisticsService: StatisticsService) {
    this.statisticsService = statisticsService;
  }

  @Get('years/:year')
  getOneYear(@Param('year', ParseIntPipe) year: number) {
    return this.statisticsService.getOneYear(year);
  }
}
