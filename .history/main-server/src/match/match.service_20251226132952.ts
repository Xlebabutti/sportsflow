import { Injectable } from '@nestjs/common';

@Injectable()
export class MatchService {
  constructor(private prisma: PrismaService) {}
}
