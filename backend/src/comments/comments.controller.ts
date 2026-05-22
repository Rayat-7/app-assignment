import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { FileStorageService } from '../storage/file-storage.service';
import { CommentsService } from './comments.service';

@Controller('api/cards/:cardId')
export class CommentsController {
  constructor(
    private readonly commentsService: CommentsService,
    private readonly storage: FileStorageService,
  ) {}

  @Get('comments')
  findAll(@Param('cardId') cardId: string) {
    return this.commentsService.findByCard(cardId);
  }

  @Post('comments')
  create(
    @Param('cardId') cardId: string,
    @Body() body: { userId: string; text: string },
  ) {
    return this.commentsService.create(cardId, body);
  }

  @Get('activity')
  activity(@Param('cardId') cardId: string) {
    const card = this.storage.getStore().cards.find((c) => c.id === cardId);
    return this.storage
      .getStore()
      .activities.filter((a) => a.cardId === cardId || a.boardId === card?.boardId)
      .slice(0, 50);
  }
}
