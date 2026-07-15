import { Module } from '@nestjs/common';
import { KakaoClient } from './kakao.client';
import { PlacesController } from './places.controller';
import { PlacesService } from './places.service';

@Module({
  controllers: [PlacesController],
  providers: [PlacesService, KakaoClient],
  exports: [PlacesService],
})
export class PlacesModule {}
