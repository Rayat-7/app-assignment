import { Card } from './types';

export function getCardColor(card: Card): string {
  if (card.completed) return '#22c55e';

  if (!card.deadline) {
    switch (card.priority) {
      case 'high':
        return '#f97316';
      case 'low':
        return '#94a3b8';
      default:
        return '#3b82f6';
    }
  }

  const hoursLeft =
    (new Date(card.deadline).getTime() - Date.now()) / (1000 * 60 * 60);

  if (hoursLeft < 0) return '#ef4444';
  if (hoursLeft <= 24) return '#f59e0b';
  if (hoursLeft <= 72) return '#eab308';
  return '#3b82f6';
}

export function formatDeadline(deadline?: string): string {
  if (!deadline) return 'No deadline';
  return new Date(deadline).toLocaleString();
}
