import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SportsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.sport.findMany();
  }

  create(code: string, name: string) {
    return this.prisma.sport.create({
      data: { code, name },
    });
  }
}
