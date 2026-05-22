import { Module } from '@nestjs/common';
import { BoardsModule } from './boards/boards.module';
import { CardsModule } from './cards/cards.module';
import { CommentsModule } from './comments/comments.module';
import { EventsModule } from './events/events.module';
import { ListsModule } from './lists/lists.module';
import { StorageModule } from './storage/storage.module';
import { UsersModule } from './users/users.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    StorageModule,
    EventsModule,
    UsersModule,
    BoardsModule,
    ListsModule,
    CardsModule,
    CommentsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
