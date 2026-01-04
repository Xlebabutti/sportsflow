import { Injectable } from '@nestjs/common';
import { SportRepository } from './repositories/sport';

@Injectable()
export class SportsService {
  constructor(private sportRepository: SportRepository) {}

  getAllSports() {
    return this.sportRepository.getSports();
  }
}
