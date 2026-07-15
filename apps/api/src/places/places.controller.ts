import { Controller, Get, Query } from '@nestjs/common';
import { PlacesService } from './places.service';

@Controller('v1/places')
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  @Get('search')
  search(@Query('query') query: unknown) {
    return this.placesService.search(query);
  }
}
