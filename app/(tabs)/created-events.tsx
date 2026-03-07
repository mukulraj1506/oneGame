import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EventCard, type EventCardItem } from '@/components/EventCard';
import { theme } from '@/constants/theme';
import { API_ENDPOINTS } from '@/constants/api';
import { useCurrentUser } from '@/context/CurrentUser';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const FOUR_HOURS_MS = 4 * 60 * 60 * 1000;

/** True if event is in the future and at least 4 hours away (modify/cancel allowed). */
function canEditEvent(eventDateTime: string): boolean {
  try {
    const t = new Date(eventDateTime).getTime();
    const now = Date.now();
    return t - now >= FOUR_HOURS_MS;
  } catch {
    return false;
  }
}

type TabKind = 'created' | 'interested';

export default function CreatedEventsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { userId } = useCurrentUser();
  const [tab, setTab] = useState<TabKind>('created');
  const [events, setEvents] = useState<EventCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelEventId, setCancelEventId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const tabRef = useRef(tab);
  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);

  const fetchEvents = useCallback(async (tabToFetch: TabKind) => {
    if (tabToFetch === 'interested' && !userId) {
      setEvents([]);
      setError(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const url =
        tabToFetch === 'created'
          ? userId
            ? API_ENDPOINTS.eventsCreatedBy(userId)
            : API_ENDPOINTS.events
          : API_ENDPOINTS.eventsInterestedBy(userId!);
      const res = await fetch(url);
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
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      fetchEvents(tabRef.current);
    }, [fetchEvents])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchEvents(tab);
  }, [fetchEvents, tab]);

  const setTabAndFetch = useCallback(
    (newTab: TabKind) => {
      setTab(newTab);
      setEvents([]);
      setError(null);
      setLoading(true);
      fetchEvents(newTab);
    },
    [fetchEvents]
  );

  const handleCancelConfirm = useCallback(async () => {
    if (!cancelEventId) return;
    setCancelling(true);
    try {
      const res = await fetch(API_ENDPOINTS.eventCancel(cancelEventId), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      if (res.ok) {
        setCancelEventId(null);
        fetchEvents();
      }
    } finally {
      setCancelling(false);
    }
  }, [cancelEventId, fetchEvents]);

  const handleModifyPress = useCallback((eventId: string) => {
    router.push({ pathname: '/(tabs)/edit-event', params: { eventId } });
  }, []);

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
        <MaterialIcons name="error-outline" size={48} color={theme.colors.error} />
        <Text style={[styles.errorText, isDark && styles.errorTextDark]}>{error}</Text>
        <Text style={[styles.retryHint, isDark && styles.retryHintDark]}>
          Pull down to retry
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, isDark && styles.screenDark]}>
      <View style={styles.toggleRow}>
        <Pressable
          style={[styles.toggle, tab === 'created' && styles.toggleActive, isDark && tab !== 'created' && styles.toggleDark]}
          onPress={() => setTabAndFetch('created')}
        >
          <Text style={[styles.toggleText, tab === 'created' && styles.toggleTextActive, isDark && tab !== 'created' && styles.toggleTextDark]}>
            Created
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, tab === 'interested' && styles.toggleActive, isDark && tab !== 'interested' && styles.toggleDark]}
          onPress={() => setTabAndFetch('interested')}
        >
          <Text style={[styles.toggleText, tab === 'interested' && styles.toggleTextActive, isDark && tab !== 'interested' && styles.toggleTextDark]}>
            Interested
          </Text>
        </Pressable>
      </View>

      {tab === 'interested' && !userId ? (
        <View style={[styles.placeholder, isDark && styles.placeholderDark]}>
          <MaterialIcons
            name="favorite-border"
            size={48}
            color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
          />
          <Text style={[styles.placeholderText, isDark && styles.placeholderTextDark]}>
            Sign in to see events you're interested in.
          </Text>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
              {tab === 'created'
                ? 'Upcoming events you created.'
                : "Events you're interested in."}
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
                name={tab === 'created' ? 'event-busy' : 'favorite-border'}
                size={48}
                color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
              />
              <Text style={[styles.emptyText, isDark && styles.emptyTextDark]}>
                {tab === 'created'
                  ? 'No upcoming events yet.'
                  : "No events you're interested in yet."}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <EventCard
              event={item}
              isDark={isDark}
              showActions={tab === 'created' && canEditEvent(item.eventDateTime)}
              onModify={tab === 'created' ? () => handleModifyPress(item.id) : undefined}
              onCancel={tab === 'created' ? () => setCancelEventId(item.id) : undefined}
            />
          )}
        />
      )}

      <ConfirmDialog
        visible={cancelEventId !== null}
        title="Cancel event"
        message="Are you sure you want to cancel this event? This cannot be undone."
        confirmLabel="Yes, cancel"
        cancelLabel="No"
        destructive
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelEventId(null)}
        isDark={isDark}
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
  toggleRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  toggle: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: 10,
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  toggleDark: {
    backgroundColor: theme.colors.backgroundDark,
    borderColor: theme.colors.borderDark,
  },
  toggleActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  toggleText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  toggleTextDark: {
    color: theme.colors.textSecondaryDark,
  },
  toggleTextActive: {
    color: '#fff',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  placeholderDark: {},
  placeholderText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  placeholderTextDark: {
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
    paddingHorizontal: theme.spacing.md,
    paddingBottom: theme.spacing.xxl,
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
    color: theme.colors.error,
    textAlign: 'center',
  },
  errorTextDark: {
    color: theme.colors.error,
  },
  retryHint: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  retryHintDark: {
    color: theme.colors.textSecondaryDark,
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
