import { Sport } from 'generated/prisma/browser';
import { PrismaService } from 'src/shared/prisma';

export class SportRepository {
  constructor(private prismaService: PrismaService) {}

  async getSports(): Promise<Sport[]> {
    const sports = await this.prismaService.sport.findMany();

    return sports;
  }
}
