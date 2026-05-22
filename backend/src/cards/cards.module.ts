import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';

@Module({
  imports: [EventsModule],
  controllers: [CardsController],
  providers: [CardsService],
})
export class CardsModule {}
