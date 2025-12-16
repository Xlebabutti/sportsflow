import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GetRangeDto {
  @ApiProperty({ example: '1ABCD12345', description: 'ID Google Spreadsheet' })
  @IsString()
  @IsNotEmpty()
  spreadsheetId: string;

  @ApiProperty({ example: 'Sheet1', description: 'Имя листа' })
  @IsString()
  @IsNotEmpty()
  sheetName: string;

  @ApiProperty({ example: 'A1:C10', description: 'Диапазон' })
  @IsString()
  @IsNotEmpty()
  range: string;
}
