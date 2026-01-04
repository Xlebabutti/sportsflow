import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma';

@Injectable()
export class SportsService {
  constructor(private prisma: PrismaService) {}
}
