import { Injectable } from '@nestjs/common';
import { SportRepository } from '../../../.history/main-server/src/sports/repositories/sport_20251217173220';

@Injectable()
export class SportsService {
  constructor(private sportRepository: SportRepository) {}

  getAllSports() {
    return this.sportRepository.getSports();
  }
}
