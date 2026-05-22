import { Injectable, NotFoundException } from '@nestjs/common';
import { List } from '../common/types';
import { EventsGateway } from '../events/events.gateway';
import { FileStorageService } from '../storage/file-storage.service';

@Injectable()
export class ListsService {
  constructor(
    private readonly storage: FileStorageService,
    private readonly events: EventsGateway,
  ) {}

  async create(boardId: string, title: string): Promise<List> {
    const store = this.storage.getStore();
    if (!store.boards.some((b) => b.id === boardId)) {
      throw new NotFoundException('Board not found');
    }

    const position = store.lists.filter((l) => l.boardId === boardId).length;
    const list: List = {
      id: this.storage.createId(),
      boardId,
      title,
      position,
    };

    await this.storage.update((s) => {
      s.lists.push(list);
    });

    await this.storage.logActivity({
      boardId,
      type: 'list.created',
      message: `List "${title}" added`,
    });

    this.events.emitBoardEvent(boardId, {
      type: 'board.updated',
      boardId,
    });

    return list;
  }

  async update(id: string, data: { title?: string }): Promise<List> {
    let updated: List | undefined;

    await this.storage.update((store) => {
      const list = store.lists.find((l) => l.id === id);
      if (!list) throw new NotFoundException('List not found');
      if (data.title !== undefined) list.title = data.title;
      updated = { ...list };
    });

    this.events.emitBoardEvent(updated!.boardId, {
      type: 'board.updated',
      boardId: updated!.boardId,
    });

    return updated!;
  }

  async reorder(boardId: string, listIds: string[]): Promise<List[]> {
    await this.storage.update((store) => {
      listIds.forEach((listId, position) => {
        const list = store.lists.find(
          (l) => l.id === listId && l.boardId === boardId,
        );
        if (list) list.position = position;
      });
    });

    this.events.emitBoardEvent(boardId, {
      type: 'board.updated',
      boardId,
    });

    return this.storage
      .getStore()
      .lists.filter((l) => l.boardId === boardId)
      .sort((a, b) => a.position - b.position);
  }

  async remove(id: string): Promise<void> {
    const list = this.storage.getStore().lists.find((l) => l.id === id);
    if (!list) throw new NotFoundException('List not found');

    await this.storage.update((store) => {
      store.lists = store.lists.filter((l) => l.id !== id);
      store.cards = store.cards.filter((c) => c.listId !== id);
    });

    this.events.emitBoardEvent(list.boardId, {
      type: 'board.updated',
      boardId: list.boardId,
    });
  }
}
