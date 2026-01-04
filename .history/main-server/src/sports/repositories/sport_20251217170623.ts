import { PrismaService } from 'src/shared/prisma';

export class SportRepository {
  constructor(private prisma: PrismaService) {}

  async getSprorts(): Promise<> {
    const sport = await this.prisma.sport.findMany();
  }
}
