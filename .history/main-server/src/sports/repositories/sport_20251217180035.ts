import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/shared/prisma';

@Injectable()
export class SportRepository {
  constructor(private prismaService: PrismaService) {}

  async getSports(): Promise<any> {
    const sports = await this.prismaService.sport.findMany();

    return sports;
  }
}
