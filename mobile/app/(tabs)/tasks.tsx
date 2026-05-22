import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { TaskCard } from '@/components/TaskCard';
import { api } from '@/lib/api';
import { Card, User } from '@/lib/types';

export default function TasksScreen() {
  const [cards, setCards] = useState<Card[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const usersById = useMemo(
    () => Object.fromEntries(users.map((u) => [u.id, u])),
    [users],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cardList, userList] = await Promise.all([
        api.cardsByDeadline(),
        api.users(),
      ]);
      setCards(cardList);
      setUsers(userList);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading && cards.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>All tasks by deadline</Text>
      <Text style={styles.sub}>
        Overdue cards are red; completed cards are green.
      </Text>
      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} />
        }
        renderItem={({ item }) => (
          <TaskCard card={item} usersById={usersById} compact />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No tasks yet. Open a board to add some.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  sub: { fontSize: 13, color: '#64748b', marginBottom: 12 },
  empty: { textAlign: 'center', color: '#94a3b8', marginTop: 40 },
});
