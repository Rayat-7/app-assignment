import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
} from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { TaskCard } from '@/components/TaskCard';
import { api } from '@/lib/api';
import { joinBoard, leaveBoard, onBoardEvent } from '@/lib/socket';
import { BoardSnapshot, Card, List, User } from '@/lib/types';

export default function BoardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<BoardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const usersById = useMemo(
    () =>
      Object.fromEntries((snapshot?.users ?? []).map((u) => [u.id, u] as const)),
    [snapshot?.users],
  );

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      setSnapshot(await api.board(id));
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    load();
    joinBoard(id);
    const unsubscribe = onBoardEvent(() => {
      load();
    });
    return () => {
      unsubscribe();
      leaveBoard(id);
    };
  }, [id, load]);

  const cardsByList = useMemo(() => {
    const map: Record<string, Card[]> = {};
    for (const list of snapshot?.lists ?? []) {
      map[list.id] = [];
    }
    for (const card of snapshot?.cards ?? []) {
      if (!map[card.listId]) map[card.listId] = [];
      map[card.listId].push(card);
    }
    for (const listId of Object.keys(map)) {
      map[listId].sort((a, b) => a.position - b.position);
    }
    return map;
  }, [snapshot]);

  async function onDragEnd(list: List, data: Card[]) {
    const moved = data.find((card, index) => card.position !== index);
    if (!moved) return;
    const index = data.findIndex((c) => c.id === moved.id);
    try {
      await api.moveCard(moved.id, list.id, index);
      await load();
    } catch (e) {
      Alert.alert('Move failed', e instanceof Error ? e.message : 'Error');
      await load();
    }
  }

  function addTask(list: List) {
    router.push({
      pathname: '/modal',
      params: { listId: list.id, boardId: list.boardId },
    });
  }

  if (loading && !snapshot) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!snapshot) {
    return (
      <View style={styles.centered}>
        <Text>Board not found</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <View style={styles.header}>
        <Text style={styles.title}>{snapshot.board.title}</Text>
        <Text style={styles.hint}>Long-press a card to drag between positions</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {snapshot.lists.map((list) => {
          const cards = cardsByList[list.id] ?? [];
          return (
            <View key={list.id} style={styles.column}>
              <View style={styles.columnHeader}>
                <Text style={styles.columnTitle}>{list.title}</Text>
                <Pressable onPress={() => addTask(list)}>
                  <Text style={styles.addLink}>+ Task</Text>
                </Pressable>
              </View>
              <DraggableFlatList
                data={cards}
                keyExtractor={(item) => item.id}
                onDragEnd={({ data }) => onDragEnd(list, data)}
                containerStyle={styles.listContainer}
                renderItem={({
                  item,
                  drag,
                  isActive,
                }: RenderItemParams<Card>) => (
                  <Pressable
                    onLongPress={drag}
                    disabled={isActive}
                    style={isActive ? styles.dragging : undefined}>
                    <TaskCard card={item} usersById={usersById} />
                  </Pressable>
                )}
              />
            </View>
          );
        })}
      </ScrollView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#e2e8f0' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 16, backgroundColor: '#1e293b' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700' },
  hint: { color: '#cbd5e1', fontSize: 12, marginTop: 4 },
  column: {
    width: 280,
    marginHorizontal: 8,
    marginVertical: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    padding: 10,
    maxHeight: '90%',
  },
  columnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  columnTitle: { fontWeight: '700', fontSize: 16, color: '#334155' },
  addLink: { color: '#2563eb', fontWeight: '600' },
  listContainer: { flexGrow: 0 },
  dragging: { opacity: 0.85, transform: [{ scale: 1.02 }] },
});
