import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { api } from '@/lib/api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function useReminders(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    async function syncReminders() {
      try {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted' || cancelled) return;

        await Notifications.cancelAllScheduledNotificationsAsync();
        const reminders = await api.reminders();

        for (const item of reminders) {
          const triggerDate = new Date(item.deadline);
          const notifyAt = new Date(triggerDate.getTime() - 30 * 60 * 1000);
          if (notifyAt.getTime() <= Date.now()) continue;

          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Task deadline soon',
              body: `${item.title} is due at ${triggerDate.toLocaleTimeString()}`,
              data: { cardId: item.cardId, boardId: item.boardId },
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: notifyAt,
            },
          });
        }
      } catch {
        // API may be offline during local development
      }
    }

    syncReminders();
    const interval = setInterval(syncReminders, 5 * 60 * 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [enabled]);
}
