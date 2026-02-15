import { theme } from '@/constants/theme';
import { SPORT_OPTIONS, USER_TYPE_OPTIONS } from '@/constants/profile';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { StepTwoData } from './types';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export interface StepTwoPlayerCoachProps {
  onNext: (data: StepTwoData) => void;
  initialData?: Partial<StepTwoData>;
  renderNextButton: (props: { isValid: boolean; onPress: () => void }) => React.ReactNode;
}

export function StepTwoPlayerCoach({
  onNext,
  initialData,
  renderNextButton,
}: StepTwoPlayerCoachProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [userType, setUserType] = useState<string | null>(
    initialData?.userType ?? null
  );
  const [userTypeError, setUserTypeError] = useState<string | null>(null);

  const [sportIds, setSportIds] = useState<string[]>(
    initialData?.sportIds ?? []
  );

  const toggleSport = useCallback((value: string) => {
    setSportIds((prev) =>
      prev.includes(value) ? prev.filter((id) => id !== value) : [...prev, value]
    );
  }, []);

  const handleNext = useCallback(() => {
    const userTypeErr = !userType ? 'Select whether you are a player or coach' : null;
    setUserTypeError(userTypeErr);
    if (userTypeErr) return;
    onNext({ userType, sportIds });
  }, [userType, sportIds, onNext]);

  const isValid = !!userType;
  const selectedCount = sportIds.length;

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={[styles.title, isDark && styles.titleDark]}>
            You're a player or coach?
          </Text>
          <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
            Pick one, then choose the sports you play or coach.
          </Text>

          <Text style={[styles.label, isDark && styles.labelDark]}>
            I am a *
          </Text>
          <View style={styles.radioRow}>
            {USER_TYPE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[
                  styles.radioOption,
                  isDark && styles.radioOptionDark,
                  userType === opt.value && styles.radioOptionSelected,
                  userType === opt.value && isDark && styles.radioOptionSelectedDark,
                ]}
                onPress={() => {
                  setUserType(opt.value);
                  setUserTypeError(null);
                }}
              >
                <View
                  style={[
                    styles.radioCircle,
                    userType === opt.value && styles.radioCircleSelected,
                    userType === opt.value && isDark && styles.radioCircleSelectedDark,
                  ]}
                >
                  {userType === opt.value && (
                    <View style={styles.radioCircleInner} />
                  )}
                </View>
                <Text
                  style={[
                    styles.radioLabel,
                    isDark && styles.radioLabelDark,
                    userType === opt.value && styles.radioLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {userTypeError && (
            <Text style={styles.errorText}>{userTypeError}</Text>
          )}

          <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
            Sports
          </Text>
          <View style={styles.selectedCountBadge}>
            <Text style={[styles.selectedCountText, isDark && styles.selectedCountTextDark]}>
              {selectedCount} selected
            </Text>
          </View>
          <View style={styles.sportList}>
            {SPORT_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[
                  styles.sportOption,
                  isDark && styles.sportOptionDark,
                  sportIds.includes(opt.value) && styles.sportOptionSelected,
                  sportIds.includes(opt.value) && isDark && styles.sportOptionSelectedDark,
                ]}
                onPress={() => toggleSport(opt.value)}
              >
                <View
                  style={[
                    styles.sportRadio,
                    sportIds.includes(opt.value) && styles.sportRadioSelected,
                    sportIds.includes(opt.value) && isDark && styles.sportRadioSelectedDark,
                  ]}
                >
                  {sportIds.includes(opt.value) && (
                    <MaterialIcons name="check" size={18} color={theme.colors.textDark} />
                  )}
                </View>
                <Text
                  style={[
                    styles.sportLabel,
                    isDark && styles.sportLabelDark,
                    sportIds.includes(opt.value) && styles.sportLabelSelected,
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {renderNextButton({ isValid, onPress: handleNext })}
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xxl,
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
  label: {
    fontSize: theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  labelDark: {
    color: theme.colors.textDark,
  },
  labelTop: {
    marginTop: theme.spacing.xl,
  },
  radioRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  radioOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  radioOptionDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  radioOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.background,
  },
  radioOptionSelectedDark: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.backgroundDark,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: theme.colors.primary,
  },
  radioCircleSelectedDark: {
    borderColor: theme.colors.primary,
  },
  radioCircleInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.primary,
  },
  radioLabel: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  radioLabelDark: {
    color: theme.colors.textDark,
  },
  radioLabelSelected: {
    fontWeight: '600',
    color: theme.colors.primary,
  },
  errorText: {
    marginTop: theme.spacing.xs,
    fontSize: theme.typography.caption,
    color: theme.colors.error,
  },
  selectedCountBadge: {
    alignSelf: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  selectedCountText: {
    fontSize: theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  selectedCountTextDark: {
    color: theme.colors.accentMuted,
  },
  sportList: {
    gap: theme.spacing.xs,
  },
  sportOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  sportOptionDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  sportOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.background,
  },
  sportOptionSelectedDark: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.backgroundDark,
  },
  sportRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sportRadioSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  sportRadioSelectedDark: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  sportLabel: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  sportLabelDark: {
    color: theme.colors.textDark,
  },
  sportLabelSelected: {
    fontWeight: '600',
    color: theme.colors.primary,
  },
});
