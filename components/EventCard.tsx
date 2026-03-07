import { theme } from '@/constants/theme';
import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export interface EventCardItem {
  id: string;
  title: string;
  sportOptionId?: string;
  location: string;
  eventDateTime: string;
  vacancy: number;
  description?: string;
  skillLevelOptionId?: string;
  createdAt?: string;
  createdByUserId?: string;
}

function formatEventDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

interface EventCardProps {
  event: EventCardItem;
  isDark: boolean;
  /** When true, show Modify and Cancel buttons inside the card (e.g. for "My events" created list). */
  showActions?: boolean;
  onModify?: () => void;
  onCancel?: () => void;
}

export function EventCard({ event, isDark, showActions, onModify, onCancel }: EventCardProps) {
  return (
    <View style={[styles.card, isDark && styles.cardDark]}>
      <Text style={[styles.cardTitle, isDark && styles.cardTitleDark]} numberOfLines={1}>
        {event.title}
      </Text>
      <View style={styles.cardRow}>
        <MaterialIcons
          name="location-on"
          size={16}
          color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
        />
        <Text style={[styles.cardMeta, isDark && styles.cardMetaDark]} numberOfLines={1}>
          {event.location}
        </Text>
      </View>
      <View style={styles.cardRow}>
        <MaterialIcons
          name="schedule"
          size={16}
          color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
        />
        <Text style={[styles.cardMeta, isDark && styles.cardMetaDark]}>
          {formatEventDate(event.eventDateTime)} · {event.vacancy} spots
        </Text>
      </View>
      {event.description ? (
        <Text
          style={[styles.cardDesc, isDark && styles.cardDescDark]}
          numberOfLines={2}
        >
          {event.description}
        </Text>
      ) : null}
      {showActions && (onModify != null || onCancel != null) ? (
        <View style={[styles.actions, isDark && styles.actionsDark]}>
          {onModify != null ? (
            <Pressable
              style={[styles.actionBtn, styles.modifyBtn, isDark && styles.modifyBtnDark]}
              onPress={onModify}
            >
              <Text style={[styles.actionBtnText, isDark && styles.actionBtnTextDark]}>Modify</Text>
            </Pressable>
          ) : null}
          {onCancel != null ? (
            <Pressable
              style={[styles.actionBtn, styles.cancelBtn]}
              onPress={onCancel}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  cardTitle: {
    fontSize: theme.typography.body,
    fontWeight: '700',
    color: theme.colors.text,
  },
  cardTitleDark: {
    color: theme.colors.textDark,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  cardMeta: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
    flex: 1,
  },
  cardMetaDark: {
    color: theme.colors.textSecondaryDark,
  },
  cardDesc: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  cardDescDark: {
    color: theme.colors.textSecondaryDark,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  actionsDark: {
    borderTopColor: theme.colors.borderDark,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 10,
    alignItems: 'center',
  },
  modifyBtn: {
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
  },
  modifyBtnDark: {
    backgroundColor: theme.colors.backgroundDark,
    borderColor: theme.colors.borderDark,
  },
  actionBtnText: {
    fontSize: theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.text,
  },
  actionBtnTextDark: {
    color: theme.colors.textDark,
  },
  cancelBtn: {
    backgroundColor: theme.colors.errorMuted,
    borderWidth: 1.5,
    borderColor: theme.colors.error,
  },
  cancelBtnText: {
    fontSize: theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.error,
  },
});
