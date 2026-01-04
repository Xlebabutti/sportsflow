import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class GoogleSheetsService {
  constructor(
    private readonly logger = new Logger(GoogleSheetsService.name),
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}
}
