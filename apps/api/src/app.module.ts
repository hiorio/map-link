import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { HealthController } from './health.controller';
import { ImportsModule } from './imports/imports.module';
import { RateLimitMiddleware } from './middleware/rate-limit.middleware';
import { PlacesModule } from './places/places.module';

@Module({
  imports: [PlacesModule, ImportsModule],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RateLimitMiddleware).forRoutes('*');
  }
}
