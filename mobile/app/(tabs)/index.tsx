import { Link, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api } from '@/lib/api';
import { API_BASE } from '@/lib/config';
import { Board } from '@/lib/types';

export default function BoardsScreen() {
  const router = useRouter();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await api.health();
      setBoards(await api.boards());
    } catch (e) {
      setError(
        `Cannot reach API at ${API_BASE}. Start backend with npm run start:dev`,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function createBoard() {
    if (!title.trim()) return;
    try {
      const board = await api.createBoard(title.trim());
      setTitle('');
      router.push(`/board/${board.id}`);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Boards</Text>
      <Text style={styles.sub}>API: {API_BASE}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.createRow}>
        <TextInput
          style={styles.input}
          placeholder="New board title"
          value={title}
          onChangeText={setTitle}
        />
        <Pressable style={styles.button} onPress={createBoard}>
          <Text style={styles.buttonText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={boards}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Link href={`/board/${item.id}`} asChild>
            <Pressable style={styles.boardItem}>
              <Text style={styles.boardTitle}>{item.title}</Text>
              {item.description ? (
                <Text style={styles.boardDesc}>{item.description}</Text>
              ) : null}
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No boards yet — create one above.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8fafc' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: { fontSize: 28, fontWeight: '700', color: '#0f172a' },
  sub: { fontSize: 12, color: '#64748b', marginBottom: 12 },
  error: { color: '#dc2626', marginBottom: 8 },
  createRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700' },
  boardItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  boardTitle: { fontSize: 18, fontWeight: '600', color: '#111' },
  boardDesc: { marginTop: 4, color: '#64748b' },
  empty: { textAlign: 'center', color: '#94a3b8', marginTop: 40 },
});
