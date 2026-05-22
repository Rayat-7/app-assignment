import { API_BASE } from './config';
import {
  Board,
  BoardSnapshot,
  Card,
  Comment,
  User,
} from './types';

export type CreateCardInput = {
  title: string;
  description?: string;
  assignedUserId?: string;
  estimatedMinutes?: number;
  deadline?: string;
  priority?: 'low' | 'medium' | 'high';
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed: ${response.status}`);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  health: () => request<{ ok: boolean }>('/api/health'),
  users: () => request<User[]>('/api/users'),
  boards: () => request<Board[]>('/api/boards'),
  board: (id: string) => request<BoardSnapshot>(`/api/boards/${id}`),
  getCard: (id: string) => request<Card>(`/api/cards/${id}`),
  createBoard: (title: string, description?: string) =>
    request<Board>('/api/boards', {
      method: 'POST',
      body: JSON.stringify({ title, description }),
    }),
  cardsByDeadline: (boardId?: string) => {
    const query = boardId
      ? `?boardId=${boardId}&sort=deadline`
      : '?sort=deadline';
    return request<Card[]>(`/api/cards${query}`);
  },
  createCard: (listId: string, data: CreateCardInput) =>
    request<Card>(`/api/lists/${listId}/cards`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCard: (id: string, data: Partial<Card>) =>
    request<Card>(`/api/cards/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  moveCard: (id: string, listId: string, position: number) =>
    request<Card>(`/api/cards/${id}/move`, {
      method: 'PATCH',
      body: JSON.stringify({ listId, position }),
    }),
  deleteCard: (id: string) =>
    request<void>(`/api/cards/${id}`, { method: 'DELETE' }),
  comments: (cardId: string) =>
    request<Comment[]>(`/api/cards/${cardId}/comments`),
  addComment: (cardId: string, userId: string, text: string) =>
    request<Comment>(`/api/cards/${cardId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ userId, text }),
    }),
  reminders: () =>
    request<
      { cardId: string; title: string; deadline: string; boardId: string }[]
    >('/api/reminders'),
};
