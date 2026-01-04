import { Controller, Get, Post, Body } from '@nestjs/common';
import { SportsService } from './sports.service';

@Controller('sports')
export class SportsController {
  constructor(private readonly sportsService: SportsService) {}

  @Get()
  getSports() {
    return this.sportsService.getAllSports;
  }
}
