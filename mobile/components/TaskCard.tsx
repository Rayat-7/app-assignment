import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getCardColor, formatDeadline } from '@/lib/cardColors';
import { Card, User } from '@/lib/types';

type Props = {
  card: Card;
  usersById: Record<string, User>;
  compact?: boolean;
};

export function TaskCard({ card, usersById, compact }: Props) {
  const assignee = card.assignedUserId
    ? usersById[card.assignedUserId]?.name
    : undefined;
  const borderColor = getCardColor(card);

  return (
    <Link href={`/card/${card.id}`} asChild>
      <Pressable
        style={[
          styles.card,
          { borderLeftColor: borderColor, borderLeftWidth: 6 },
          compact && styles.compact,
        ]}>
        <Text style={styles.title} numberOfLines={2}>
          {card.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{card.priority.toUpperCase()}</Text>
          {card.estimatedMinutes ? (
            <Text style={styles.meta}>{card.estimatedMinutes}m</Text>
          ) : null}
        </View>
        <Text style={styles.deadline}>{formatDeadline(card.deadline)}</Text>
        {assignee ? <Text style={styles.assignee}>@{assignee}</Text> : null}
        {card.completed ? (
          <Text style={styles.done}>Completed</Text>
        ) : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  compact: {
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  meta: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  deadline: {
    marginTop: 4,
    fontSize: 12,
    color: '#475569',
  },
  assignee: {
    marginTop: 4,
    fontSize: 12,
    color: '#2563eb',
  },
  done: {
    marginTop: 6,
    fontSize: 12,
    color: '#16a34a',
    fontWeight: '700',
  },
});
