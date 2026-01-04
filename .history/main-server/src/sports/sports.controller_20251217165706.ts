import { Controller, Get, Post, Body } from '@nestjs/common';
import { SportsService } from './sports.service';

@Controller('sports')
export class SportsController {
  constructor(private readonly sportsService: SportsService) {}

  @Get()
  getSports() {
    return this.sportsService.findAll();
  }

  @Post()
  createSport(@Body('code') code: string, @Body('name') name: string) {
    return this.sportsService.create(code, name);
  }
}
