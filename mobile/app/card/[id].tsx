import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { api } from '@/lib/api';
import { formatDeadline, getCardColor } from '@/lib/cardColors';
import { Card, Comment, User } from '@/lib/types';

export default function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [card, setCard] = useState<Card | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);

  const usersById = useMemo(
    () => Object.fromEntries(users.map((u) => [u.id, u])),
    [users],
  );

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [cardData, userList, commentList] = await Promise.all([
        api.getCard(id),
        api.users(),
        api.comments(id),
      ]);
      setCard(cardData);
      setUsers(userList);
      setComments(commentList);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleComplete() {
    if (!card) return;
    const updated = await api.updateCard(card.id, {
      completed: !card.completed,
    });
    setCard(updated);
  }

  async function submitComment() {
    if (!card || !commentText.trim() || users.length === 0) return;
    await api.addComment(card.id, users[0].id, commentText.trim());
    setCommentText('');
    setComments(await api.comments(card.id));
  }

  if (loading || !card) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
      </View>
    );
  }

  const accent = getCardColor(card);
  const assignee = card.assignedUserId
    ? usersById[card.assignedUserId]?.name
    : 'Unassigned';

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.banner, { backgroundColor: accent }]}>
        <Text style={styles.bannerText}>
          {card.completed ? 'Completed' : formatDeadline(card.deadline)}
        </Text>
      </View>

      <Text style={styles.title}>{card.title}</Text>
      {card.description ? (
        <Text style={styles.description}>{card.description}</Text>
      ) : null}
      <Text style={styles.meta}>Priority: {card.priority}</Text>
      <Text style={styles.meta}>
        Estimate: {card.estimatedMinutes ?? '—'} minutes
      </Text>
      <Text style={styles.meta}>Assignee: {assignee}</Text>

      <Pressable style={styles.primaryButton} onPress={toggleComplete}>
        <Text style={styles.primaryButtonText}>
          {card.completed ? 'Mark incomplete' : 'Mark complete'}
        </Text>
      </Pressable>

      <Text style={styles.section}>Comments</Text>
      <View style={styles.commentRow}>
        <TextInput
          style={styles.input}
          placeholder="Add a comment"
          value={commentText}
          onChangeText={setCommentText}
        />
        <Pressable style={styles.send} onPress={submitComment}>
          <Text style={styles.sendText}>Post</Text>
        </Pressable>
      </View>

      <FlatList
        data={comments}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.comment}>
            <Text style={styles.commentAuthor}>
              {usersById[item.userId]?.name ?? 'User'}
            </Text>
            <Text>{item.text}</Text>
          </View>
        )}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  banner: { padding: 12, borderRadius: 8, marginBottom: 12 },
  bannerText: { color: '#fff', fontWeight: '700' },
  title: { fontSize: 24, fontWeight: '700', color: '#0f172a' },
  description: { marginTop: 8, color: '#475569', lineHeight: 20 },
  meta: { marginTop: 6, color: '#64748b' },
  primaryButton: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 12,
  },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  section: { fontSize: 18, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  commentRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  send: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  sendText: { color: '#fff', fontWeight: '600' },
  comment: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  commentAuthor: { fontWeight: '700', marginBottom: 4 },
});
