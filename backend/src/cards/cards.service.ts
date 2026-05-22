import { Injectable, NotFoundException } from '@nestjs/common';
import { Card, Priority } from '../common/types';
import { EventsGateway } from '../events/events.gateway';
import { FileStorageService } from '../storage/file-storage.service';

export interface CreateCardDto {
  title: string;
  description?: string;
  assignedUserId?: string;
  estimatedMinutes?: number;
  deadline?: string;
  priority?: Priority;
}

export interface UpdateCardDto {
  title?: string;
  description?: string;
  assignedUserId?: string | null;
  estimatedMinutes?: number | null;
  deadline?: string | null;
  priority?: Priority;
  completed?: boolean;
  listId?: string;
}

@Injectable()
export class CardsService {
  constructor(
    private readonly storage: FileStorageService,
    private readonly events: EventsGateway,
  ) {}

  findByBoard(boardId: string, sort?: string): Card[] {
    let cards = this.storage.getStore().cards.filter((c) => c.boardId === boardId);

    if (sort === 'deadline') {
      cards = [...cards].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    } else {
      cards = cards.sort((a, b) => a.position - b.position);
    }

    return cards;
  }

  findAllSorted(sort?: string): Card[] {
    let cards = [...this.storage.getStore().cards];
    if (sort === 'deadline') {
      cards.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    }
    return cards;
  }

  findOne(id: string): Card {
    const card = this.storage.getStore().cards.find((c) => c.id === id);
    if (!card) throw new NotFoundException('Card not found');
    return card;
  }

  async create(listId: string, data: CreateCardDto): Promise<Card> {
    const store = this.storage.getStore();
    const list = store.lists.find((l) => l.id === listId);
    if (!list) throw new NotFoundException('List not found');

    const position = store.cards.filter((c) => c.listId === listId).length;
    const now = new Date().toISOString();

    const card: Card = {
      id: this.storage.createId(),
      boardId: list.boardId,
      listId,
      title: data.title,
      description: data.description,
      assignedUserId: data.assignedUserId,
      estimatedMinutes: data.estimatedMinutes,
      deadline: data.deadline,
      priority: data.priority ?? 'medium',
      completed: false,
      position,
      createdAt: now,
      updatedAt: now,
    };

    await this.storage.update((s) => {
      s.cards.push(card);
    });

    await this.storage.logActivity({
      boardId: card.boardId,
      cardId: card.id,
      userId: card.assignedUserId,
      type: 'card.created',
      message: `Task "${card.title}" created`,
    });

    this.events.emitBoardEvent(card.boardId, {
      type: 'card.created',
      boardId: card.boardId,
      cardId: card.id,
    });

    return card;
  }

  async update(id: string, data: UpdateCardDto): Promise<Card> {
    let updated: Card | undefined;
    const now = new Date().toISOString();

    await this.storage.update((store) => {
      const card = store.cards.find((c) => c.id === id);
      if (!card) throw new NotFoundException('Card not found');

      if (data.title !== undefined) card.title = data.title;
      if (data.description !== undefined) card.description = data.description;
      if (data.assignedUserId !== undefined) {
        card.assignedUserId = data.assignedUserId ?? undefined;
      }
      if (data.estimatedMinutes !== undefined) {
        card.estimatedMinutes = data.estimatedMinutes ?? undefined;
      }
      if (data.deadline !== undefined) {
        card.deadline = data.deadline ?? undefined;
      }
      if (data.priority !== undefined) card.priority = data.priority;
      if (data.completed !== undefined) card.completed = data.completed;
      if (data.listId !== undefined && data.listId !== card.listId) {
        const list = store.lists.find((l) => l.id === data.listId);
        if (!list || list.boardId !== card.boardId) {
          throw new NotFoundException('Target list not found on this board');
        }
        card.listId = data.listId;
        card.position = store.cards.filter((c) => c.listId === data.listId).length;
      }

      card.updatedAt = now;
      updated = { ...card };
    });

    await this.storage.logActivity({
      boardId: updated!.boardId,
      cardId: id,
      userId: updated!.assignedUserId,
      type: 'card.updated',
      message: `Task "${updated!.title}" updated`,
    });

    this.events.emitBoardEvent(updated!.boardId, {
      type: 'card.updated',
      boardId: updated!.boardId,
      cardId: id,
    });

    return updated!;
  }

  async move(
    id: string,
    payload: { listId: string; position: number },
  ): Promise<Card> {
    let moved: Card | undefined;

    await this.storage.update((store) => {
      const card = store.cards.find((c) => c.id === id);
      if (!card) throw new NotFoundException('Card not found');

      const list = store.lists.find((l) => l.id === payload.listId);
      if (!list || list.boardId !== card.boardId) {
        throw new NotFoundException('Target list not found');
      }

      const oldListId = card.listId;
      card.listId = payload.listId;
      card.updatedAt = new Date().toISOString();

      const sameListCards = store.cards
        .filter((c) => c.listId === payload.listId && c.id !== id)
        .sort((a, b) => a.position - b.position);

      sameListCards.splice(payload.position, 0, card);
      sameListCards.forEach((c, index) => {
        c.position = index;
      });

      if (oldListId !== payload.listId) {
        store.cards
          .filter((c) => c.listId === oldListId)
          .sort((a, b) => a.position - b.position)
          .forEach((c, index) => {
            c.position = index;
          });
      }

      moved = { ...card };
    });

    this.events.emitBoardEvent(moved!.boardId, {
      type: 'card.moved',
      boardId: moved!.boardId,
      cardId: id,
    });

    return moved!;
  }

  async remove(id: string): Promise<void> {
    const card = this.findOne(id);

    await this.storage.update((store) => {
      store.cards = store.cards.filter((c) => c.id !== id);
      store.comments = store.comments.filter((c) => c.cardId !== id);
    });

    await this.storage.logActivity({
      boardId: card.boardId,
      cardId: id,
      type: 'card.deleted',
      message: `Task "${card.title}" deleted`,
    });

    this.events.emitBoardEvent(card.boardId, {
      type: 'card.deleted',
      boardId: card.boardId,
      cardId: id,
    });
  }
}
