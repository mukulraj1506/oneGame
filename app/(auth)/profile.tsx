import {
  StepOnePersonal,
  StepTwoPlayerCoach,
  StepThreeSportRatings,
  type StepOneData,
  type StepTwoData,
  type StepThreeData,
} from '@/components/setup-profile';
import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const TOTAL_STEPS = 3;

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [step, setStep] = useState(0);
  const [stepOneData, setStepOneData] = useState<StepOneData | null>(null);
  const [stepTwoData, setStepTwoData] = useState<StepTwoData | null>(null);
  const [stepThreeData, setStepThreeData] = useState<StepThreeData | null>(null);

  const handleStepOneNext = useCallback((data: StepOneData) => {
    setStepOneData(data);
    setStep(1);
  }, []);

  const handleStepTwoNext = useCallback((data: StepTwoData) => {
    setStepTwoData(data);
    setStep(2);
  }, []);

  const handleStepThreeComplete = useCallback((data: StepThreeData) => {
    setStepThreeData(data);
    // TODO: submit all collected data (stepOneData + stepTwoData + data) to API, then navigate
    router.replace('/(tabs)');
  }, []);

  const handleBack = useCallback(() => {
    if (step === 0) {
      router.back();
    } else {
      setStep(step - 1);
    }
  }, [step]);

  const renderNextButton = useCallback(
    ({ isValid, onPress }: { isValid: boolean; onPress: () => void }) => (
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.nextIconButton,
            isValid ? styles.nextIconActive : styles.nextIconDisabled,
            isDark && !isValid && styles.nextIconDisabledDark,
            pressed && styles.nextIconPressed,
          ]}
          onPress={onPress}
          accessibilityLabel="Next"
        >
          <MaterialIcons
            name="arrow-forward"
            size={28}
            color={
              isValid
                ? theme.colors.textDark
                : isDark
                  ? theme.colors.buttonDisabledTextDark
                  : theme.colors.buttonDisabledText
            }
          />
        </Pressable>
      </View>
    ),
    [isDark]
  );

  return (
    <KeyboardAvoidingView
      style={[styles.screen, isDark && styles.screenDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <Pressable
        style={styles.backRow}
        onPress={handleBack}
        accessibilityLabel="Back"
      >
        <MaterialIcons
          name="arrow-back"
          size={24}
          color={isDark ? theme.colors.textDark : theme.colors.text}
        />
        <Text style={[styles.backText, isDark && styles.backTextDark]}>
          Back
        </Text>
      </Pressable>

      {step === 0 && (
        <StepOnePersonal
          onNext={handleStepOneNext}
          initialData={stepOneData ?? undefined}
          renderNextButton={renderNextButton}
        />
      )}
      {step === 1 && (
        <StepTwoPlayerCoach
          onNext={handleStepTwoNext}
          initialData={stepTwoData ?? undefined}
          renderNextButton={renderNextButton}
        />
      )}
      {step === 2 && stepTwoData && (
        <StepThreeSportRatings
          sportIds={stepTwoData.sportIds}
          onComplete={handleStepThreeComplete}
          initialData={stepThreeData ?? undefined}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.spacing.lg,
  },
  screenDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
  },
  backText: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  backTextDark: {
    color: theme.colors.textDark,
  },
  footer: {
    position: 'absolute',
    bottom: theme.spacing.xl,
    right: theme.spacing.lg,
  },
  nextIconButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextIconActive: {
    backgroundColor: theme.colors.primary,
  },
  nextIconDisabled: {
    backgroundColor: theme.colors.buttonDisabledBg,
    borderWidth: 1.5,
    borderColor: theme.colors.buttonDisabledBorder,
  },
  nextIconDisabledDark: {
    backgroundColor: theme.colors.buttonDisabledBgDark,
    borderColor: theme.colors.buttonDisabledBorderDark,
  },
  nextIconPressed: {
    opacity: 0.9,
  },
});
