import { theme } from '@/constants/theme';
import { GENDER_OPTIONS } from '@/constants/profile';
import { useColorScheme } from '@/hooks/useColorScheme';
import { validateFullName } from '@/utils/validation';
import type { StepOneData } from './types';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const isWeb = Platform.OS === 'web';

const DateTimePickerNative = isWeb
  ? null
  : require('@react-native-community/datetimepicker').default;

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function toInputDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export interface StepOnePersonalProps {
  onNext: (data: StepOneData) => void;
  initialData?: Partial<StepOneData>;
  renderNextButton: (props: { isValid: boolean; onPress: () => void }) => React.ReactNode;
}

export function StepOnePersonal({
  onNext,
  initialData,
  renderNextButton,
}: StepOnePersonalProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [fullName, setFullName] = useState(initialData?.fullName ?? '');
  const [fullNameError, setFullNameError] = useState<string | null>(null);
  const [fullNameTouched, setFullNameTouched] = useState(false);

  const [genderValue, setGenderValue] = useState<string | null>(
    initialData?.gender ?? null
  );
  const [genderError, setGenderError] = useState<string | null>(null);
  const [genderModalVisible, setGenderModalVisible] = useState(false);

  const [birthday, setBirthday] = useState<Date | null>(initialData?.birthday ?? null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [profileImageUri, setProfileImageUri] = useState<string | null>(
    initialData?.profileImageUri ?? null
  );

  const pickImage = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setProfileImageUri(result.assets[0].uri);
    }
  }, []);

  const removeImage = useCallback(() => {
    setProfileImageUri(null);
  }, []);

  const handleFullNameChange = useCallback((value: string) => {
    setFullName(value);
    if (fullNameTouched) setFullNameError(validateFullName(value));
  }, [fullNameTouched]);

  const handleFullNameBlur = useCallback(() => {
    setFullNameTouched(true);
    setFullNameError(validateFullName(fullName));
  }, [fullName]);

  const handleGenderSelect = useCallback((value: string) => {
    setGenderValue(value);
    setGenderError(null);
    setGenderModalVisible(false);
  }, []);

  const handleDateChange = useCallback(
    (_: unknown, selectedDate?: Date) => {
      if (Platform.OS === 'android') setShowDatePicker(false);
      if (selectedDate) setBirthday(selectedDate);
    },
    []
  );

  const handleWebDateChange = useCallback(
    (e: { target: { value: string } }) => {
      const value = e.target?.value;
      if (value) setBirthday(new Date(value));
    },
    []
  );

  const handleNext = useCallback(() => {
    const nameErr = validateFullName(fullName);
    const genderErr = !genderValue ? 'Select your gender' : null;

    setFullNameError(nameErr);
    setGenderError(genderErr);
    setFullNameTouched(true);

    if (nameErr || genderErr) return;

    onNext({
      fullName: fullName.trim(),
      gender: genderValue,
      birthday,
      profileImageUri: profileImageUri ?? undefined,
    });
  }, [fullName, genderValue, birthday, profileImageUri, onNext]);

  const isValid = !validateFullName(fullName) && !!genderValue;
  const genderLabel = genderValue
    ? GENDER_OPTIONS.find((o) => o.value === genderValue)?.label ?? 'Select gender'
    : 'Select gender';

  return (
    <>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={[styles.title, isDark && styles.titleDark]}>
            Almost there
          </Text>
          <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
            Tell us a bit about yourself.
          </Text>

          <Text style={[styles.label, isDark && styles.labelDark]}>Full Name *</Text>
          <TextInput
            style={[
              styles.input,
              isDark && styles.inputDark,
              fullNameError && fullNameTouched && styles.inputError,
            ]}
            placeholder="Enter full name"
            placeholderTextColor={theme.colors.textSecondary}
            value={fullName}
            onChangeText={handleFullNameChange}
            onBlur={handleFullNameBlur}
            autoCapitalize="words"
            accessibilityLabel="Full name"
          />
          {fullNameError && fullNameTouched && (
            <Text style={styles.errorText}>{fullNameError}</Text>
          )}

          <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
            Profile photo
          </Text>
          {profileImageUri ? (
            <View style={[styles.photoField, isDark && styles.photoFieldDark]}>
              <Image
                source={{ uri: profileImageUri }}
                style={styles.photoPreview}
                accessibilityLabel="Profile photo preview"
              />
              <Pressable
                style={styles.removePhotoBtn}
                onPress={removeImage}
                hitSlop={8}
              >
                <MaterialIcons
                  name="close"
                  size={16}
                  color={theme.colors.error}
                />
                <Text style={styles.removePhotoText}>Remove</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              style={[styles.uploadPhotoBtn, isDark && styles.uploadPhotoBtnDark]}
              onPress={pickImage}
            >
              <MaterialIcons
                name="add-a-photo"
                size={20}
                color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
              />
              <Text style={[styles.uploadPhotoText, isDark && styles.uploadPhotoTextDark]}>
                Upload photo
              </Text>
            </Pressable>
          )}

          <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
            Gender *
          </Text>
          <Pressable
            style={[
              styles.dropdown,
              isDark && styles.dropdownDark,
              genderError && styles.inputError,
            ]}
            onPress={() => setGenderModalVisible(true)}
            accessibilityLabel="Gender"
          >
            <Text
              style={[
                styles.dropdownText,
                isDark && styles.dropdownTextDark,
                !genderValue && styles.dropdownPlaceholder,
              ]}
            >
              {genderLabel}
            </Text>
            <MaterialIcons
              name="keyboard-arrow-down"
              size={24}
              color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
            />
          </Pressable>
          {genderError && <Text style={styles.errorText}>{genderError}</Text>}

          <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
            Birthday
          </Text>
          <Pressable
            style={[styles.dropdown, isDark && styles.dropdownDark]}
            onPress={() => setShowDatePicker(true)}
            accessibilityLabel="Birthday"
          >
            <Text
              style={[
                styles.dropdownText,
                isDark && styles.dropdownTextDark,
                !birthday && styles.dropdownPlaceholder,
              ]}
            >
              {birthday ? formatDate(birthday) : 'Select date'}
            </Text>
            <MaterialIcons
              name="calendar-today"
              size={20}
              color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
            />
          </Pressable>
        </View>
      </ScrollView>

      {renderNextButton({ isValid, onPress: handleNext })}

      <Modal
        visible={genderModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setGenderModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setGenderModalVisible(false)}
        >
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>
              Select gender
            </Text>
            {GENDER_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[
                  styles.modalOption,
                  isDark && styles.modalOptionDark,
                  genderValue === opt.value && styles.modalOptionSelected,
                  genderValue === opt.value && isDark && styles.modalOptionSelectedDark,
                ]}
                onPress={() => handleGenderSelect(opt.value)}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    isDark && styles.modalOptionTextDark,
                    genderValue === opt.value && styles.modalOptionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
                {genderValue === opt.value && (
                  <MaterialIcons name="check" size={22} color={theme.colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {showDatePicker && isWeb && (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable
            style={styles.datePickerModalOverlay}
            onPress={() => setShowDatePicker(false)}
          >
            <View
              style={[styles.datePickerModalContent, isDark && styles.datePickerModalContentDark]}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.datePickerHeader}>
                <Text style={[styles.datePickerTitle, isDark && styles.datePickerTitleDark]}>
                  Select birthday
                </Text>
                <Pressable onPress={() => setShowDatePicker(false)} hitSlop={12}>
                  <Text style={styles.datePickerDone}>Done</Text>
                </Pressable>
              </View>
              <View style={styles.webDateInputWrapper}>
                {/* @ts-expect-error - web-only: HTML input type="date" for calendar */}
                <input
                  type="date"
                  value={birthday ? toInputDate(birthday) : ''}
                  max={toInputDate(new Date())}
                  onChange={handleWebDateChange}
                  style={{
                    width: '100%',
                    padding: 12,
                    fontSize: 16,
                    borderRadius: 8,
                    border: `1.5px solid ${theme.colors.border}`,
                    backgroundColor: theme.colors.surface,
                    color: theme.colors.text,
                  }}
                />
              </View>
            </View>
          </Pressable>
        </Modal>
      )}
      {showDatePicker && !isWeb && Platform.OS === 'ios' && DateTimePickerNative && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable
            style={styles.datePickerModalOverlay}
            onPress={() => setShowDatePicker(false)}
          >
            <View
              style={[styles.datePickerModalContent, isDark && styles.datePickerModalContentDark]}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.datePickerHeader}>
                <Text style={[styles.datePickerTitle, isDark && styles.datePickerTitleDark]}>
                  Select birthday
                </Text>
                <Pressable onPress={() => setShowDatePicker(false)} hitSlop={12}>
                  <Text style={styles.datePickerDone}>Done</Text>
                </Pressable>
              </View>
              <DateTimePickerNative
                value={birthday ?? new Date()}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
                maximumDate={new Date()}
              />
            </View>
          </Pressable>
        </Modal>
      )}
      {showDatePicker && !isWeb && Platform.OS === 'android' && DateTimePickerNative && (
        <DateTimePickerNative
          value={birthday ?? new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
          maximumDate={new Date()}
        />
      )}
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
    marginBottom: theme.spacing.xs,
  },
  labelDark: {
    color: theme.colors.textDark,
  },
  labelTop: {
    marginTop: theme.spacing.lg,
  },
  uploadPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.sm,
  },
  uploadPhotoBtnDark: {
    borderColor: theme.colors.borderDark,
    backgroundColor: theme.colors.surfaceDark,
  },
  uploadPhotoText: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  uploadPhotoTextDark: {
    color: theme.colors.textSecondaryDark,
  },
  photoField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    marginBottom: theme.spacing.sm,
  },
  photoFieldDark: {
    borderColor: theme.colors.borderDark,
    backgroundColor: theme.colors.surfaceDark,
  },
  photoPreview: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.border,
  },
  removePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  removePhotoText: {
    fontSize: theme.typography.caption,
    color: theme.colors.error,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    fontSize: theme.typography.body,
    color: theme.colors.text,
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
    marginTop: theme.spacing.xs,
    fontSize: theme.typography.caption,
    color: theme.colors.error,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  dropdownDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
  },
  dropdownText: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  dropdownTextDark: {
    color: theme.colors.textDark,
  },
  dropdownPlaceholder: {
    color: theme.colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl + 24,
  },
  modalContentDark: {
    backgroundColor: theme.colors.surfaceDark,
  },
  modalTitle: {
    fontSize: theme.typography.title,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  modalTitleDark: {
    color: theme.colors.textDark,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    marginBottom: theme.spacing.xs,
  },
  modalOptionDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  modalOptionSelected: {
    backgroundColor: theme.colors.border,
  },
  modalOptionSelectedDark: {
    backgroundColor: theme.colors.borderDark,
  },
  modalOptionText: {
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  modalOptionTextDark: {
    color: theme.colors.textDark,
  },
  modalOptionTextSelected: {
    fontWeight: '600',
    color: theme.colors.primary,
  },
  datePickerModalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  datePickerModalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: theme.spacing.xl,
  },
  datePickerModalContentDark: {
    backgroundColor: theme.colors.surfaceDark,
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  webDateInputWrapper: {
    padding: theme.spacing.lg,
    minWidth: 200,
  },
  datePickerTitle: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  datePickerTitleDark: {
    color: theme.colors.textDark,
  },
  datePickerDone: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  datePickerAndroid: {
    alignSelf: 'center',
  },
});
