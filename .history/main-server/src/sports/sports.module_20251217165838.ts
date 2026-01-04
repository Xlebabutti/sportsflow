import { Module } from '@nestjs/common';
import { SportsService } from './sports.service';
import { SportsController } from './sports.controller';
import { PrismaService } from 'src/shared/prisma';

@Module({
  controllers: [SportsController],
  providers: [SportsService, PrismaService],
})
export class SportsModule {}
