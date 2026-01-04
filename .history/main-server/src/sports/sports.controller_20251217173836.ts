import { Controller, Get } from '@nestjs/common';

import { SportRepository } from './repositories/sport';

@Controller('sports')
export class SportsController {
  constructor(private sportRepository: SportRepository) {}

  @Get()
  async getSports() {
    return this.sportRepository.getSports();
  }
}
