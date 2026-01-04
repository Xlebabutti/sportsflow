import { PrismaService } from 'src/shared/prisma';
import { Prisma } from 'generated/prisma';

export class SportRepository {
  constructor(private prismaService: PrismaService) {}

  async getSports(): Promise<Prisma.Sport[]> {
    const sports = await this.prismaService.sport.findMany();

    return sports;
  }
}
