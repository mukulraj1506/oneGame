import { theme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';
import { validateOtp } from '@/utils/validation';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function OtpScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { phone } = useLocalSearchParams<{ phone?: string }>();

  const goBack = () => router.back();

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const handleChange = useCallback((value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 6);
    setOtp(digits);
    if (touched) setError(validateOtp(digits));
  }, [touched]);

  const handleBlur = useCallback(() => {
    setTouched(true);
    setError(validateOtp(otp));
  }, [otp]);

  const handleVerify = useCallback(() => {
    const err = validateOtp(otp);
    setError(err);
    setTouched(true);
    if (err) return;
    // TODO: verify OTP with backend, then navigate to profile
    router.replace('/profile');
  }, [otp]);

  const isValid = !validateOtp(otp);

  const maskedPhone = phone
    ? `${phone.slice(0, 2)}******${phone.slice(-2)}`
    : 'your number';

  return (
    <KeyboardAvoidingView
      style={[styles.screen, isDark && styles.screenDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <View style={styles.content}>
        <Pressable onPress={goBack} style={styles.backRow} accessibilityLabel="Back">
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={isDark ? theme.colors.textDark : theme.colors.text}
          />
          <Text style={[styles.backText, isDark && styles.backTextDark]}>Back</Text>
        </Pressable>
        <Text style={[styles.title, isDark && styles.titleDark]}>
          Enter verification code
        </Text>
        <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
          We sent a 6-digit code to {maskedPhone}.
        </Text>

        <TextInput
          style={[
            styles.input,
            isDark && styles.inputDark,
            error && touched && styles.inputError,
          ]}
          placeholder="000000"
          placeholderTextColor={theme.colors.textSecondary}
          value={otp}
          onChangeText={handleChange}
          onBlur={handleBlur}
          keyboardType="number-pad"
          maxLength={6}
          accessibilityLabel="OTP code"
        />
        {error && touched && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.button,
            isValid ? styles.buttonActive : styles.buttonDisabled,
            isDark && !isValid && styles.buttonDisabledDark,
            pressed && isValid && styles.buttonPressed,
          ]}
          onPress={handleVerify}
          disabled={!isValid}
          accessibilityLabel="Verify"
        >
          <Text
            style={[
              styles.buttonText,
              !isValid && styles.buttonTextDisabled,
              !isValid && isDark && styles.buttonTextDisabledDark,
            ]}
          >
            Verify
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
  },
  screenDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  content: {
    maxWidth: 340,
    width: '100%',
    alignSelf: 'center',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  backText: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  backTextDark: {
    color: theme.colors.textDark,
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
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    fontSize: theme.typography.title,
    color: theme.colors.text,
    letterSpacing: 8,
    textAlign: 'center',
  },
  inputDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
    color: theme.colors.textDark,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  errorText: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.caption,
    color: theme.colors.error,
  },
  button: {
    marginTop: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: theme.colors.primary,
  },
  buttonDisabled: {
    backgroundColor: theme.colors.buttonDisabledBg,
    borderWidth: 1.5,
    borderColor: theme.colors.buttonDisabledBorder,
  },
  buttonDisabledDark: {
    backgroundColor: theme.colors.buttonDisabledBgDark,
    borderColor: theme.colors.buttonDisabledBorderDark,
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.textDark,
  },
  buttonTextDisabled: {
    color: theme.colors.buttonDisabledText,
  },
  buttonTextDisabledDark: {
    color: theme.colors.buttonDisabledTextDark,
  },
});
