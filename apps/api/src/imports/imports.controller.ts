import { Body, Controller, Post } from '@nestjs/common';
import { ImportsService } from './imports.service';

@Controller('v1/imports')
export class ImportsController {
  constructor(private readonly importsService: ImportsService) {}

  @Post('instagram/resolve')
  resolve(@Body() body: unknown) {
    return this.importsService.resolve(body);
  }
}
