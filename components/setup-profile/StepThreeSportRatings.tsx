import { theme } from '@/constants/theme';
import { RATING_OPTIONS, SPORT_OPTIONS } from '@/constants/profile';
import type { SelectOption } from '@/constants/profile';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { StepThreeData } from './types';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

function ratingValueToIndex(value: string | undefined, options: SelectOption[]): number {
  if (!value) return -1;
  const i = options.findIndex((o) => o.value === value);
  return i >= 0 ? i : -1;
}
function indexToRatingValue(index: number, options: SelectOption[]): string {
  const opt = options[Math.min(Math.max(0, index), options.length - 1)];
  return opt?.value ?? '';
}

export interface StepThreeSportRatingsProps {
  sportIds: string[];
  onComplete: (data: StepThreeData) => void;
  initialData?: Partial<StepThreeData>;
  /** Rating level options for the slider. Pass from API when ready; defaults to RATING_OPTIONS. */
  ratingOptions?: SelectOption[];
}

function getSportLabel(sportId: string): string {
  return SPORT_OPTIONS.find((o) => o.value === sportId)?.label ?? sportId;
}

export function StepThreeSportRatings({
  sportIds,
  onComplete,
  initialData,
  ratingOptions = RATING_OPTIONS,
}: StepThreeSportRatingsProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [sportRatings, setSportRatings] = useState<Record<string, string>>(
    () => initialData?.sportRatings ?? {}
  );

  const setRating = useCallback((sportId: string, rating: string) => {
    setSportRatings((prev) => ({ ...prev, [sportId]: rating }));
  }, []);

  const setRatingByIndex = useCallback(
    (sportId: string, index: number) =>
      setRating(sportId, indexToRatingValue(index, ratingOptions)),
    [setRating, ratingOptions]
  );

  const handleLetsBegin = useCallback(() => {
    const fullRatings = sportIds.reduce<Record<string, string>>(
      (acc, id) => ({ ...acc, [id]: sportRatings[id] ?? '' }),
      {}
    );
    onComplete({ sportRatings: fullRatings });
  }, [sportRatings, sportIds, onComplete]);

  const sportsWithLabels = useMemo(
    () => sportIds.map((id) => ({ id, label: getSportLabel(id) })),
    [sportIds]
  );

  const allRatingsSelected =
    sportIds.length === 0 ||
    sportIds.every((id) => (sportRatings[id] ?? '').length > 0);

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Text style={[styles.title, isDark && styles.titleDark]}>
            How would you rate yourself?
          </Text>
          <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
            Pick a level for each sport you selected.
          </Text>

          {sportsWithLabels.length === 0 ? (
            <Text style={[styles.emptyText, isDark && styles.emptyTextDark]}>
              You didn’t select any sports. You can add them later from your profile.
            </Text>
          ) : (
            sportsWithLabels.map(({ id, label }) => {
              const selectedIndex = ratingValueToIndex(sportRatings[id], ratingOptions);
              return (
                <View key={id} style={styles.sportBlock}>
                  <Text style={[styles.sportName, isDark && styles.sportNameDark]}>
                    {label}
                  </Text>
                  <View style={[styles.sliderTrack, isDark && styles.sliderTrackDark]}>
                    {ratingOptions.map((opt, index) => {
                      const isSelected = selectedIndex === index;
                      return (
                        <Pressable
                          key={opt.value}
                          style={[
                            styles.sliderSegment,
                            index === 0 && styles.sliderSegmentFirst,
                            index === ratingOptions.length - 1 && styles.sliderSegmentLast,
                            isSelected && styles.sliderSegmentSelected,
                            isSelected && isDark && styles.sliderSegmentSelectedDark,
                          ]}
                          onPress={() => setRatingByIndex(id, index)}
                        >
                          <Text
                            style={[
                              styles.sliderSegmentText,
                              isDark && styles.sliderSegmentTextDark,
                              isSelected && styles.sliderSegmentTextSelected,
                            ]}
                            numberOfLines={1}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.letsBeginButton,
            allRatingsSelected ? styles.letsBeginButtonActive : styles.letsBeginButtonDisabled,
            allRatingsSelected && isDark && styles.letsBeginButtonDark,
            !allRatingsSelected && isDark && styles.letsBeginButtonDisabledDark,
            pressed && allRatingsSelected && styles.letsBeginButtonPressed,
          ]}
          onPress={handleLetsBegin}
          disabled={!allRatingsSelected}
          accessibilityLabel="Let's begin"
        >
          <Text
            style={[
              styles.letsBeginText,
              !allRatingsSelected && styles.letsBeginTextDisabled,
              !allRatingsSelected && isDark && styles.letsBeginTextDisabledDark,
            ]}
          >
            Let’s begin
          </Text>
          <MaterialIcons
            name="arrow-forward"
            size={22}
            color={
              allRatingsSelected
                ? theme.colors.textDark
                : isDark
                  ? theme.colors.buttonDisabledTextDark
                  : theme.colors.buttonDisabledText
            }
          />
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
  content: {
    maxWidth: 340,
    width: '100%',
    alignSelf: 'center',
    paddingTop: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.title,
    fontWeight: '700',
    color: theme.colors.text,
  },
  titleDark: {
    color: theme.colors.textDark,
  },
  subtitle: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xl,
  },
  subtitleDark: {
    color: theme.colors.textSecondaryDark,
  },
  emptyText: {
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  emptyTextDark: {
    color: theme.colors.textSecondaryDark,
  },
  sportBlock: {
    marginBottom: theme.spacing.xl,
  },
  sportName: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  sportNameDark: {
    color: theme.colors.textDark,
  },
  sliderTrack: {
    flexDirection: 'row',
    height: 44,
    backgroundColor: theme.colors.border,
    borderRadius: 22,
    overflow: 'hidden',
  },
  sliderTrackDark: {
    backgroundColor: theme.colors.borderDark,
  },
  sliderSegment: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xs,
  },
  sliderSegmentFirst: {
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 22,
  },
  sliderSegmentLast: {
    borderTopRightRadius: 22,
    borderBottomRightRadius: 22,
  },
  sliderSegmentSelected: {
    backgroundColor: theme.colors.primary,
  },
  sliderSegmentSelectedDark: {
    backgroundColor: theme.colors.primaryDark,
  },
  sliderSegmentText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  sliderSegmentTextDark: {
    color: theme.colors.textSecondaryDark,
  },
  sliderSegmentTextSelected: {
    color: theme.colors.textDark,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    paddingTop: theme.spacing.md,
  },
  letsBeginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: 12,
  },
  letsBeginButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  letsBeginButtonDark: {
    backgroundColor: theme.colors.primaryDark,
  },
  letsBeginButtonDisabled: {
    backgroundColor: theme.colors.buttonDisabledBg,
    borderWidth: 1.5,
    borderColor: theme.colors.buttonDisabledBorder,
  },
  letsBeginButtonDisabledDark: {
    backgroundColor: theme.colors.buttonDisabledBgDark,
    borderColor: theme.colors.buttonDisabledBorderDark,
  },
  letsBeginButtonPressed: {
    opacity: 0.9,
  },
  letsBeginText: {
    fontSize: theme.typography.body,
    fontWeight: '700',
    color: theme.colors.textDark,
  },
  letsBeginTextDisabled: {
    color: theme.colors.buttonDisabledText,
  },
  letsBeginTextDisabledDark: {
    color: theme.colors.buttonDisabledTextDark,
  },
});
