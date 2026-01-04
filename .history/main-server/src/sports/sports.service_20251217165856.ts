import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma';

@Injectable()
export class SportsService {
  constructor(private prisma: PrismaService) {}

  getAllSports() {
    return this.prisma.sport.findMany();
  }

  create(code: string, name: string) {
    return this.prisma.sport.create({
      data: { code, name },
    });
  }
}
