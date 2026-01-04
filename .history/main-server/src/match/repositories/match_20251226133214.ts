import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma';

@Injectable()
export class MatchRepository {
  constructor(private prismaService: PrismaService) {}

  async getMatches(): Promise<any> {
    const matches = await this.prismaService.match.findMany();

    return matches;
  }
}
