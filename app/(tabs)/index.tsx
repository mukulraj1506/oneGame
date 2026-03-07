import { EventCard, type EventCardItem } from '@/components/EventCard';
import { theme } from '@/constants/theme';
import { API_ENDPOINTS } from '@/constants/api';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function EventsNearMeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [events, setEvents] = useState<EventCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch(API_ENDPOINTS.events);
      if (!res.ok) throw new Error('Could not load events');
      const data = (await res.json()) as EventCardItem[];
      setEvents(Array.isArray(data) ? data : []);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setEvents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchEvents();
    }, [fetchEvents])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchEvents();
  }, [fetchEvents]);

  if (loading && events.length === 0) {
    return (
      <View style={[styles.center, styles.screen, isDark && styles.screenDark]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, isDark && styles.loadingTextDark]}>
          Loading events…
        </Text>
      </View>
    );
  }

  if (error && events.length === 0) {
    return (
      <View style={[styles.center, styles.screen, isDark && styles.screenDark]}>
        <MaterialIcons
          name="error-outline"
          size={48}
          color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
        />
        <Text style={[styles.errorText, isDark && styles.errorTextDark]}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchEvents}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <Text style={[styles.retryHint, isDark && styles.retryHintDark]}>
          Pull down to refresh when back on the list.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, isDark && styles.screenDark]}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
            Upcoming events near you.
          </Text>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <MaterialIcons
              name="event-busy"
              size={48}
              color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
            />
            <Text style={[styles.emptyText, isDark && styles.emptyTextDark]}>
              No upcoming events near you yet.
            </Text>
          </View>
        }
        renderItem={({ item }) => <EventCard event={item} isDark={isDark} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screenDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
  },
  loadingTextDark: {
    color: theme.colors.textSecondaryDark,
  },
  errorText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.body,
    color: theme.colors.text,
    textAlign: 'center',
  },
  errorTextDark: {
    color: theme.colors.textDark,
  },
  retryButton: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  retryHint: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  retryHintDark: {
    color: theme.colors.textSecondaryDark,
  },
  subtitle: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  subtitleDark: {
    color: theme.colors.textSecondaryDark,
  },
  listContent: {
    paddingTop: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
  },
  emptyTextDark: {
    color: theme.colors.textSecondaryDark,
  },
});
