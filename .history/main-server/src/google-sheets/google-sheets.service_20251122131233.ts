import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class GoogleSheetsService {
  private sheets;
  constructor(private readonly logger = new Logger(GoogleSheetsService.name)) {}
}
