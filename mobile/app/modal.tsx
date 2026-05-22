import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { api, CreateCardInput } from '@/lib/api';

export default function CreateTaskModal() {
  const router = useRouter();
  const { listId } = useLocalSearchParams<{ listId: string; boardId: string }>();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('');
  const [deadline, setDeadline] = useState('');
  const [priority, setPriority] =
    useState<CreateCardInput['priority']>('medium');

  async function save() {
    if (!listId || !title.trim()) {
      Alert.alert('Title is required');
      return;
    }

    const payload: CreateCardInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      estimatedMinutes: estimatedMinutes
        ? Number(estimatedMinutes)
        : undefined,
      deadline: deadline.trim()
        ? new Date(deadline.trim()).toISOString()
        : undefined,
    };

    try {
      await api.createCard(listId, payload);
      router.back();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>New task</Text>
      <TextInput
        style={styles.input}
        placeholder="Title *"
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline
      />
      <TextInput
        style={styles.input}
        placeholder="Estimated minutes"
        keyboardType="numeric"
        value={estimatedMinutes}
        onChangeText={setEstimatedMinutes}
      />
      <TextInput
        style={styles.input}
        placeholder="Deadline (ISO or parseable date)"
        value={deadline}
        onChangeText={setDeadline}
      />
      <Text style={styles.label}>Priority</Text>
      <View style={styles.row}>
        {(['low', 'medium', 'high'] as const).map((value) => (
          <Pressable
            key={value}
            style={[
              styles.chip,
              priority === value && styles.chipActive,
            ]}
            onPress={() => setPriority(value)}>
            <Text
              style={
                priority === value ? styles.chipTextActive : styles.chipText
              }>
              {value}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.save} onPress={save}>
        <Text style={styles.saveText}>Create task</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  label: { fontWeight: '600', marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  chipActive: { backgroundColor: '#2563eb' },
  chipText: { color: '#334155' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  save: {
    backgroundColor: '#16a34a',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
