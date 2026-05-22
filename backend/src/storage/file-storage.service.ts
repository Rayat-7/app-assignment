import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { Activity, DataStore } from '../common/types';

const EMPTY_STORE: DataStore = {
  users: [],
  boards: [],
  lists: [],
  cards: [],
  comments: [],
  activities: [],
};

@Injectable()
export class FileStorageService implements OnModuleInit {
  private readonly dataDir = path.join(process.cwd(), 'data');
  private readonly storePath = path.join(this.dataDir, 'store.json');
  private cache: DataStore = { ...EMPTY_STORE };

  async onModuleInit() {
    await this.load();
  }

  getStore(): DataStore {
    return this.cache;
  }

  async update(mutator: (store: DataStore) => void): Promise<DataStore> {
    const draft: DataStore = structuredClone(this.cache);
    mutator(draft);
    this.cache = draft;
    await this.persist();
    return this.cache;
  }

  createId(): string {
    return randomUUID();
  }

  async logActivity(
    partial: Omit<Activity, 'id' | 'createdAt'>,
  ): Promise<Activity> {
    const activity: Activity = {
      id: this.createId(),
      createdAt: new Date().toISOString(),
      ...partial,
    };
    await this.update((store) => {
      store.activities.unshift(activity);
      store.activities = store.activities.slice(0, 500);
    });
    return activity;
  }

  private async load() {
    await fs.mkdir(this.dataDir, { recursive: true });
    try {
      const raw = await fs.readFile(this.storePath, 'utf-8');
      this.cache = { ...EMPTY_STORE, ...JSON.parse(raw) };
    } catch {
      this.cache = structuredClone(EMPTY_STORE);
      await this.seedDemoData();
      await this.persist();
    }
  }

  private async persist() {
    await fs.writeFile(this.storePath, JSON.stringify(this.cache, null, 2));
  }

  private async seedDemoData() {
    const now = new Date();
    const userId = this.createId();
    const boardId = this.createId();
    const todoId = this.createId();
    const doingId = this.createId();
    const doneId = this.createId();

    this.cache.users.push({
      id: userId,
      name: 'Alex Learner',
      email: 'alex@example.com',
    });

    this.cache.boards.push({
      id: boardId,
      title: 'Product Sprint',
      description: 'Demo board — edit tasks from the mobile app',
      createdAt: now.toISOString(),
    });

    this.cache.lists.push(
      { id: todoId, boardId, title: 'To Do', position: 0 },
      { id: doingId, boardId, title: 'In Progress', position: 1 },
      { id: doneId, boardId, title: 'Done', position: 2 },
    );

    const deadlines = [
      new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
      new Date(now.getTime() + 20 * 60 * 60 * 1000),
      new Date(now.getTime() - 2 * 60 * 60 * 1000),
    ];

    this.cache.cards.push(
      {
        id: this.createId(),
        boardId,
        listId: todoId,
        title: 'Set up Expo app',
        description: 'Connect mobile client to NestJS API',
        assignedUserId: userId,
        estimatedMinutes: 120,
        deadline: deadlines[0].toISOString(),
        priority: 'high',
        completed: false,
        position: 0,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
      {
        id: this.createId(),
        boardId,
        listId: doingId,
        title: 'Wire WebSocket updates',
        assignedUserId: userId,
        estimatedMinutes: 90,
        deadline: deadlines[1].toISOString(),
        priority: 'medium',
        completed: false,
        position: 0,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
      {
        id: this.createId(),
        boardId,
        listId: doneId,
        title: 'Read Assignment1.md',
        estimatedMinutes: 15,
        deadline: deadlines[2].toISOString(),
        priority: 'low',
        completed: true,
        position: 0,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    );

    await this.logActivity({
      boardId,
      type: 'seed',
      message: 'Demo data created for learning',
    });
  }
}
