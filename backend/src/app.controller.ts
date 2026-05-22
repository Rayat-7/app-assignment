import { Controller, Get } from '@nestjs/common';
import { FileStorageService } from './storage/file-storage.service';

@Controller('api')
export class AppController {
  constructor(private readonly storage: FileStorageService) {}

  @Get('health')
  health() {
    const store = this.storage.getStore();
    return {
      ok: true,
      storage: 'file',
      counts: {
        boards: store.boards.length,
        cards: store.cards.length,
        users: store.users.length,
      },
    };
  }

  @Get('reminders')
  reminders() {
    const now = Date.now();
    const in24h = now + 24 * 60 * 60 * 1000;
    return this.storage
      .getStore()
      .cards.filter((card) => {
        if (card.completed || !card.deadline) return false;
        const deadline = new Date(card.deadline).getTime();
        return deadline >= now && deadline <= in24h;
      })
      .map((card) => ({
        cardId: card.id,
        title: card.title,
        deadline: card.deadline,
        boardId: card.boardId,
      }));
  }
}
