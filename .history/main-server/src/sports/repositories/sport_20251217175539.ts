import { PrismaService } from 'src/shared/prisma';

export class SportRepository {
  constructor(private prismaService: PrismaService) {}

  async getSports(): Promise<any> {
    const sports = await this.prismaService.sport.findMany();

    return sports;
  }
}
