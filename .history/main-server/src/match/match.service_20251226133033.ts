import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma';

@Injectable()
export class MatchService {
  constructor(private prismaService: PrismaService) {}

  async createMatch() {}
}
