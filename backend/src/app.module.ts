import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ItemsModule } from './items/items.module';
import { AuthMiddleware } from './auth.middleware';

@Module({
  imports: [ItemsModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
