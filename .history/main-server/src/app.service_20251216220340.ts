import { Injectable } from '@nestjs/common';
import { PrismaService } from './shared/prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private PrismaService: PrismaService) {}

  getHello(): string {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    this.PrismaService.user.findMany().then((data) => {
      console.log('User:', data);
    });

    return 'Hello World!';
  }
}
