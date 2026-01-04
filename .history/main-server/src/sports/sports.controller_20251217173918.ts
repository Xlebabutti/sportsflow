import { Controller, Get } from '@nestjs/common';

import { SportRepository } from './repositories/sport';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Sports')
@Controller('sports')
export class SportsController {
  constructor(private sportRepository: SportRepository) {}

  @Get()
  async getSports() {
    return this.sportRepository.getSports();
  }
}
