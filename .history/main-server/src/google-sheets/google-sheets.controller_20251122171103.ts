import { Controller, Get, Query } from '@nestjs/common';
import { GoogleSheetsService } from './google-sheets.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Google Sheets')
@Controller('google-sheets')
export class GoogleSheetsController {
  constructor(private readonly googleSheetsService: GoogleSheetsService) {}

  @Get('vmix')
  @ApiOperation({ summary: 'Получить данные для vMix' })
  @ApiResponse({ status: 200, description: 'Данные успешно получены' })
  getVmixData() {
    return this.googleSheetsService.getVmixData();
  }

  @Get('filter')
  getFilteredData(
    @Query('discipline') discipline: string,
    @Query('rank') rank: string,
  ) {
    return this.googleSheetsService.filterByDisciplineAndRank(discipline, rank);
  }

  @Get('sort')
  getSortedData() {
    return this.googleSheetsService.sortByScoreDescending();
  }

  @Get('field')
  getFilteredByField(
    @Query('field') field: string,
    @Query('value') value: string,
  ) {
    return this.googleSheetsService.filterByField(field, value);
  }

  @Get('reset')
  async resetData() {
    return this.googleSheetsService.reset();
  }

  @Get('set-frequency')
  setUpdateFrequency(@Query('ms') ms: string) {
    const num = parseInt(ms, 10);
    this.googleSheetsService.setUpdateFrequency(num);
    return { message: `Частота обновления установлена на ${num}ms` };
  }
}
