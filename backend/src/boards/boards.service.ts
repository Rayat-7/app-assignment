import { Injectable, NotFoundException } from '@nestjs/common';
import { Board, BoardSnapshot } from '../common/types';
import { EventsGateway } from '../events/events.gateway';
import { FileStorageService } from '../storage/file-storage.service';

@Injectable()
export class BoardsService {
  constructor(
    private readonly storage: FileStorageService,
    private readonly events: EventsGateway,
  ) {}

  findAll(): Board[] {
    return [...this.storage.getStore().boards].sort(
      (a, b) => b.createdAt.localeCompare(a.createdAt),
    );
  }

  findSnapshot(id: string): BoardSnapshot {
    const store = this.storage.getStore();
    const board = store.boards.find((b) => b.id === id);
    if (!board) throw new NotFoundException('Board not found');

    const lists = store.lists
      .filter((l) => l.boardId === id)
      .sort((a, b) => a.position - b.position);
    const cards = store.cards
      .filter((c) => c.boardId === id)
      .sort((a, b) => a.position - b.position);

    return { board, lists, cards, users: store.users };
  }

  async create(data: { title: string; description?: string }): Promise<Board> {
    const board: Board = {
      id: this.storage.createId(),
      title: data.title,
      description: data.description,
      createdAt: new Date().toISOString(),
    };

    const defaultLists = ['To Do', 'In Progress', 'Done'];

    await this.storage.update((store) => {
      store.boards.push(board);
      defaultLists.forEach((title, position) => {
        store.lists.push({
          id: this.storage.createId(),
          boardId: board.id,
          title,
          position,
        });
      });
    });

    await this.storage.logActivity({
      boardId: board.id,
      type: 'board.created',
      message: `Board "${board.title}" created`,
    });

    this.events.emitBoardEvent(board.id, {
      type: 'board.updated',
      boardId: board.id,
    });

    return board;
  }

  async update(
    id: string,
    data: { title?: string; description?: string },
  ): Promise<Board> {
    let updated: Board | undefined;

    await this.storage.update((store) => {
      const board = store.boards.find((b) => b.id === id);
      if (!board) throw new NotFoundException('Board not found');
      if (data.title !== undefined) board.title = data.title;
      if (data.description !== undefined) board.description = data.description;
      updated = { ...board };
    });

    this.events.emitBoardEvent(id, { type: 'board.updated', boardId: id });
    return updated!;
  }

  async remove(id: string): Promise<void> {
    await this.storage.update((store) => {
      if (!store.boards.some((b) => b.id === id)) {
        throw new NotFoundException('Board not found');
      }
      store.boards = store.boards.filter((b) => b.id !== id);
      const listIds = store.lists.filter((l) => l.boardId === id).map((l) => l.id);
      store.lists = store.lists.filter((l) => l.boardId !== id);
      const cardIds = store.cards
        .filter((c) => c.boardId === id)
        .map((c) => c.id);
      store.cards = store.cards.filter((c) => c.boardId !== id);
      store.comments = store.comments.filter((c) => !cardIds.includes(c.cardId));
      store.activities = store.activities.filter((a) => a.boardId !== id);
      void listIds;
    });

    this.events.emitBoardEvent(id, { type: 'board.updated', boardId: id });
  }
}
