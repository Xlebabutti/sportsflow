import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { GoogleSheetsService } from './google-sheets.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetRangeDto } from './dto/get-range.dto';
import { GetValuesDto } from './dto/get-values.dto';
@ApiTags('Google Sheets')
@Controller('google-sheets')
export class GoogleSheetsController {
  constructor(private readonly googleSheetsService: GoogleSheetsService) {}

  @Get('vmix')
  async getVmixData() {
    return this.googleSheetsService.getVmixData();
  }

  @Get('filter')
  async filter(
    @Query('discipline') discipline: string,
    @Query('rank') rank: string,
  ) {
    return this.googleSheetsService.filterByDisciplineAndRank(discipline, rank);
  }

  @Get('sort')
  async sortByScore() {
    return this.googleSheetsService.sortByScoreDescending();
  }

  @Get('reset')
  async reset(
    @Query('spreadsheetId') spreadsheetId: string,
    @Query('range') range: string,
  ) {
    return this.googleSheetsService.reset(spreadsheetId, range);
  }

  @Get('filterByField')
  async filterByField(
    @Query('field') field: string,
    @Query('value') value: string,
  ) {
    return this.googleSheetsService.filterByField(field, value);
  }
}
