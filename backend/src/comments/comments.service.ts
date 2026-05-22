import { Injectable, NotFoundException } from '@nestjs/common';
import { Comment } from '../common/types';
import { EventsGateway } from '../events/events.gateway';
import { FileStorageService } from '../storage/file-storage.service';

@Injectable()
export class CommentsService {
  constructor(
    private readonly storage: FileStorageService,
    private readonly events: EventsGateway,
  ) {}

  findByCard(cardId: string): Comment[] {
    return this.storage
      .getStore()
      .comments.filter((c) => c.cardId === cardId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async create(
    cardId: string,
    data: { userId: string; text: string },
  ): Promise<Comment> {
    const card = this.storage.getStore().cards.find((c) => c.id === cardId);
    if (!card) throw new NotFoundException('Card not found');

    const comment: Comment = {
      id: this.storage.createId(),
      cardId,
      userId: data.userId,
      text: data.text,
      createdAt: new Date().toISOString(),
    };

    await this.storage.update((store) => {
      store.comments.push(comment);
    });

    await this.storage.logActivity({
      boardId: card.boardId,
      cardId,
      userId: data.userId,
      type: 'comment.created',
      message: 'New comment on task',
    });

    this.events.emitBoardEvent(card.boardId, {
      type: 'comment.created',
      boardId: card.boardId,
      cardId,
    });

    return comment;
  }
}
