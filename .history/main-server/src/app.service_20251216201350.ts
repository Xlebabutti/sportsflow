import { Injectable } from '@nestjs/common';
import { PrismaService } from './shared/prisma/prisma.service';

@Injectable()
export class AppService {
  constructor(private PrismaService: PrismaService) {}

  getHello(): string {
    this.PrismaService.user
      .findMany()
      .then((data) => {
        console.log('User:', data);
      })
      .catch((error: any) => {
        console.log(error);
      });

    return 'Hello World!';
  }
}
