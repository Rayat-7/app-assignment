import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { BoardsController } from './boards.controller';
import { BoardsService } from './boards.service';

@Module({
  imports: [EventsModule],
  controllers: [BoardsController],
  providers: [BoardsService],
})
export class BoardsModule {}
