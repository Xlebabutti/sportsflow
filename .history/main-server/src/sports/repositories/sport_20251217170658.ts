import { PrismaService } from 'src/shared/prisma';

export class SportRepository {
  constructor(private prisma: PrismaService) {}

  async getSports(): Promise<Sport> {
    const sports = await this.prisma.sport.findMany();
    return sports;
  }
}
