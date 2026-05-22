export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
}

export interface List {
  id: string;
  boardId: string;
  title: string;
  position: number;
}

export interface Card {
  id: string;
  boardId: string;
  listId: string;
  title: string;
  description?: string;
  assignedUserId?: string;
  estimatedMinutes?: number;
  deadline?: string;
  priority: Priority;
  completed: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  cardId: string;
  userId: string;
  text: string;
  createdAt: string;
}

export interface BoardSnapshot {
  board: Board;
  lists: List[];
  cards: Card[];
  users: User[];
}

export type RealtimeEvent = {
  type: string;
  boardId: string;
  cardId?: string;
};
