import { Module } from '@nestjs/common';
import { SportsController } from './sports.controller';
import { SportRepository } from './repositories/sport';

@Module({
  controllers: [SportsController],
  providers: [SportRepository],
  exports: [SportRepository],
})
export class SportsModule {}
