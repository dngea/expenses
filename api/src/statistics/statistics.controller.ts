import { Controller, Get, Param } from '@nestjs/common';
import { StatisticsService } from './statistics.service.js';

@Controller('statistics')
export class StatisticsController {
  // add here the service
  private readonly statisticsService: StatisticsService;

  constructor(statisticsService: StatisticsService) {
    this.statisticsService = statisticsService;
  }

  @Get('years/:id')
  getOneYear(@Param('id') year: number) {
    return this.statisticsService.getOneYear(year);
  }
}
