import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../../constants/theme';
import { useDriveStore } from '../../store/driveStore';
import SessionCard from '../../components/SessionCard';

type FilterType = 'all' | 'good' | 'fair' | 'poor';

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'good', label: 'Good+' },
  { key: 'fair', label: 'Fair' },
  { key: 'poor', label: 'Poor' },
];

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { sessions, clearHistory } = useDriveStore((s) => ({
    sessions: s.sessions,
    clearHistory: s.clearHistory,
  }));

  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = sessions.filter((s) => {
    if (filter === 'all') return true;
    if (filter === 'good') return s.score >= 70;
    if (filter === 'fair') return s.score >= 50 && s.score < 70;
    if (filter === 'poor') return s.score < 50;
    return true;
  });

  function confirmClear() {
    Alert.alert(
      'Clear History',
      'This will permanently delete all saved drive sessions.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: () => clearHistory(),
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Drive History</Text>
        {sessions.length > 0 && (
          <Pressable onPress={confirmClear} style={styles.clearBtn}>
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color={Colors.accent.red}
            />
          </Pressable>
        )}
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {FILTERS.map((f) => (
          <Pressable
            key={f.key}
            style={[
              styles.filterChip,
              filter === f.key && styles.filterActive,
            ]}
            onPress={() => setFilter(f.key)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f.key && styles.filterTextActive,
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Results count */}
      {sessions.length > 0 && (
        <Text style={styles.count}>
          {filtered.length} drive{filtered.length !== 1 ? 's' : ''}
        </Text>
      )}

      {/* Sessions list */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {sessions.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="history"
              size={48}
              color={Colors.text.muted}
            />
            <Text style={styles.emptyTitle}>No drive history</Text>
            <Text style={styles.emptyText}>
              Complete a drive to see your sessions here
            </Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="filter-off-outline"
              size={40}
              color={Colors.text.muted}
            />
            <Text style={styles.emptyTitle}>No matching drives</Text>
            <Text style={styles.emptyText}>Try a different filter</Text>
          </View>
        ) : (
          filtered.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onPress={() => router.push(`/session/${session.id}`)}
            />
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg.base },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.subtle,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.accent.red + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterScroll: { flexGrow: 0 },
  filterContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.bg.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  filterActive: {
    backgroundColor: Colors.accent.primary + '20',
    borderColor: Colors.accent.primary,
  },
  filterText: { fontSize: 13, fontWeight: '600', color: Colors.text.secondary },
  filterTextActive: { color: Colors.accent.primary },
  count: {
    fontSize: 12,
    color: Colors.text.muted,
    paddingHorizontal: Spacing.lg,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  scroll: { flex: 1 },
  content: { padding: Spacing.lg, paddingTop: 8 },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 10,
  },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: Colors.text.secondary },
  emptyText: { fontSize: 13, color: Colors.text.muted, textAlign: 'center' },
});
