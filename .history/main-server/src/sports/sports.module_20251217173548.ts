import { Module } from '@nestjs/common';
|import { SportsService } from './sports.service';
import { SportsController } from './sports.controller';
import { SportRepository } from './repositories/sport';

@Module({
  controllers: [SportsController],
  providers: [SportRepository],
})
export class SportsModule {}
