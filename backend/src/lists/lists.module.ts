import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { ListsController } from './lists.controller';
import { ListsService } from './lists.service';

@Module({
  imports: [EventsModule],
  controllers: [ListsController],
  providers: [ListsService],
})
export class ListsModule {}
