import { Injectable } from '@nestjs/common';

@Injectable()
export class GoogleSheetsService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}
}
