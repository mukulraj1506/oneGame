import { ConfirmDialog } from '@/components/ConfirmDialog';
import type { EventCardItem } from '@/components/EventCard';
import { theme } from '@/constants/theme';
import { API_ENDPOINTS } from '@/constants/api';
import { useColorScheme } from '@/hooks/useColorScheme';
import {
  validateEventDateTime,
  validateEventLocation,
  validateEventVacancy,
} from '@/utils/validation';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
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

function formatDateTime(date: Date): string {
  return date.toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

function toISO8601Local(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const M = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const m = pad(date.getMinutes());
  const s = pad(date.getSeconds());
  return `${y}-${M}-${d}T${h}:${m}:${s}`;
}

function toInputDateTimeLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const M = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const h = pad(date.getHours());
  const m = pad(date.getMinutes());
  return `${y}-${M}-${d}T${h}:${m}`;
}

interface OptionItem {
  id: string;
  type: string;
  label: string;
  value?: string;
}

export default function EditEventScreen() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [event, setEvent] = useState<EventCardItem | null>(null);
  const [eventLoadError, setEventLoadError] = useState<string | null>(null);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [sportOptions, setSportOptions] = useState<OptionItem[]>([]);
  const [skillLevelOptions, setSkillLevelOptions] = useState<OptionItem[]>([]);

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationTouched, setLocationTouched] = useState(false);
  const [eventDateTime, setEventDateTime] = useState<Date>(new Date());
  const [dateTimeError, setDateTimeError] = useState<string | null>(null);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [vacancy, setVacancy] = useState('');
  const [vacancyError, setVacancyError] = useState<string | null>(null);
  const [vacancyTouched, setVacancyTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [skillLevelOptionId, setSkillLevelOptionId] = useState<string | null>(null);
  const [skillModalVisible, setSkillModalVisible] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  const submitAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!eventId) {
      setEventLoadError('Missing event');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const [eventRes, sportRes, skillRes] = await Promise.all([
          fetch(API_ENDPOINTS.eventById(eventId)),
          fetch(API_ENDPOINTS.options('sport')),
          fetch(API_ENDPOINTS.options('skill_level')),
        ]);
        if (cancelled) return;
        if (!eventRes.ok) {
          setEventLoadError('Event not found');
          return;
        }
        const eventData = (await eventRes.json()) as EventCardItem;
        const sportData = (await sportRes.json()) as OptionItem[];
        const skillData = (await skillRes.json()) as OptionItem[];
        setEvent(eventData);
        setSportOptions(Array.isArray(sportData) ? sportData : []);
        setSkillLevelOptions(Array.isArray(skillData) ? skillData : []);
        setTitle(eventData.title ?? '');
        setLocation(eventData.location ?? '');
        setEventDateTime(
          eventData.eventDateTime
            ? new Date(eventData.eventDateTime)
            : new Date()
        );
        setVacancy(String(eventData.vacancy ?? ''));
        setDescription(eventData.description ?? '');
        setSkillLevelOptionId(eventData.skillLevelOptionId ?? null);
      } catch {
        if (!cancelled) setEventLoadError('Failed to load event');
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [eventId]);

  const handleLocationChange = useCallback(
    (value: string) => {
      setLocation(value);
      if (locationTouched) setLocationError(validateEventLocation(value));
    },
    [locationTouched]
  );
  const handleLocationBlur = useCallback(() => {
    setLocationTouched(true);
    setLocationError(validateEventLocation(location));
  }, [location]);
  const handleDateTimeChange = useCallback((_: unknown, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowDateTimePicker(false);
    if (selectedDate) {
      setEventDateTime(selectedDate);
      setDateTimeError(null);
    }
  }, []);
  const handleWebDateTimeChange = useCallback((e: { target: { value: string } }) => {
    const value = e.target?.value;
    if (value) {
      setEventDateTime(new Date(value));
      setDateTimeError(null);
    }
  }, []);
  const handleVacancyChange = useCallback(
    (value: string) => {
      const digits = value.replace(/\D/g, '').slice(0, 4);
      setVacancy(digits);
      if (vacancyTouched) setVacancyError(validateEventVacancy(digits));
    },
    [vacancyTouched]
  );
  const handleVacancyBlur = useCallback(() => {
    setVacancyTouched(true);
    setVacancyError(validateEventVacancy(vacancy));
  }, [vacancy]);
  const handleSkillSelect = useCallback((id: string | null) => {
    setSkillLevelOptionId(id);
    setSkillModalVisible(false);
  }, []);

  const performSave = useCallback(async () => {
    const locationErr = validateEventLocation(location);
    const vacancyErr = validateEventVacancy(vacancy);
    const dateTimeErr = validateEventDateTime(eventDateTime);
    setLocationError(locationErr);
    setVacancyError(vacancyErr);
    setDateTimeError(dateTimeErr);
    setLocationTouched(true);
    setVacancyTouched(true);
    if (locationErr || vacancyErr || dateTimeErr || !eventId) return;
    setShowSaveConfirm(false);
    setSubmitError(null);
    setIsSubmitting(true);
    const controller = new AbortController();
    submitAbortRef.current = controller;
    const payload = {
      title: title.trim(),
      location: location.trim(),
      eventDateTime: toISO8601Local(eventDateTime),
      vacancy: parseInt(vacancy, 10),
      ...(description.trim() && { description: description.trim() }),
      ...(skillLevelOptionId && { skillLevelOptionId: skillLevelOptionId }),
    };
    try {
      const res = await fetch(API_ENDPOINTS.eventUpdate(eventId), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(body || 'Update failed');
      }
      router.replace('/(tabs)/created-events');
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      setSubmitError(e instanceof Error ? e.message : 'Could not update event.');
    } finally {
      submitAbortRef.current = null;
      setIsSubmitting(false);
    }
  }, [title, location, vacancy, eventDateTime, description, skillLevelOptionId, eventId]);

  const handleSavePress = useCallback(() => {
    const locationErr = validateEventLocation(location);
    const vacancyErr = validateEventVacancy(vacancy);
    const dateTimeErr = validateEventDateTime(eventDateTime);
    setLocationError(locationErr);
    setVacancyError(vacancyErr);
    setDateTimeError(dateTimeErr);
    setLocationTouched(true);
    setVacancyTouched(true);
    if (locationErr || vacancyErr || dateTimeErr) return;
    setShowSaveConfirm(true);
  }, [location, vacancy, eventDateTime]);

  const sportLabel =
    event?.sportOptionId != null
      ? sportOptions.find((o) => o.id === event.sportOptionId)?.label ?? 'Sport'
      : 'Sport';
  const skillLabel =
    skillLevelOptionId != null
      ? skillLevelOptions.find((o) => o.id === skillLevelOptionId)?.label ?? 'Any level'
      : 'Any level';

  if (eventLoadError || (!event && !optionsLoading)) {
    return (
      <View style={[styles.screen, styles.centered, isDark && styles.screenDark]}>
        <Text style={[styles.errorText, isDark && styles.errorTextDark]}>
          {eventLoadError ?? 'Event not found'}
        </Text>
        <Pressable style={styles.backButton} onPress={() => router.replace('/(tabs)/created-events')}>
          <Text style={styles.backButtonText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={[styles.screen, styles.centered, isDark && styles.screenDark]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, isDark && styles.loadingTextDark]}>
          Loading…
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.screen, isDark && styles.screenDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      {submitError ? (
        <View style={[styles.errorBanner, isDark && styles.errorBannerDark]}>
          <MaterialIcons name="error-outline" size={20} color={theme.colors.error} />
          <Text style={styles.errorBannerText}>{submitError}</Text>
          <Pressable onPress={() => setSubmitError(null)} style={styles.errorDismiss}>
            <MaterialIcons name="close" size={22} color={theme.colors.textSecondary} />
          </Pressable>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>Edit your event details for "{event.title}"</Text>
        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Event Title *</Text>
        <View style={[styles.dropdown, isDark && styles.dropdownDark, styles.dropdownReadOnly]}>
          <Text style={[styles.dropdownText, isDark && styles.dropdownTextDark]} numberOfLines={1}>
            {title || '—'}
          </Text>
          <MaterialIcons name="lock" size={20} color={theme.colors.textSecondary} />
        </View>

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Sport</Text>
        <View style={[styles.dropdown, isDark && styles.dropdownDark, styles.dropdownReadOnly]}>
          <Text style={[styles.dropdownText, isDark && styles.dropdownTextDark]}>{sportLabel}</Text>
          <MaterialIcons name="lock" size={20} color={theme.colors.textSecondary} />
        </View>

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Venue / Location *</Text>
        <TextInput
          style={[
            styles.input,
            isDark && styles.inputDark,
            locationError && locationTouched && styles.inputError,
          ]}
          placeholder="e.g. Community Sports Center"
          placeholderTextColor={theme.colors.textSecondary}
          value={location}
          onChangeText={handleLocationChange}
          onBlur={handleLocationBlur}
          autoCapitalize="words"
        />
        {locationError && locationTouched && <Text style={styles.errorText}>{locationError}</Text>}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Date & time *</Text>
        {isWeb ? (
          <View style={styles.webDateTimeWrapper}>
            <input
              type="datetime-local"
              value={toInputDateTimeLocal(eventDateTime)}
              min={toInputDateTimeLocal(new Date())}
              onChange={handleWebDateTimeChange}
              style={{
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
                padding: 12,
                fontSize: 16,
                borderRadius: 12,
                border: `1.5px solid ${isDark ? theme.colors.borderDark : theme.colors.border}`,
                backgroundColor: isDark ? theme.colors.surfaceDark : theme.colors.surface,
                color: isDark ? theme.colors.textDark : theme.colors.text,
              }}
            />
          </View>
        ) : (
          <Pressable
            style={[styles.dropdown, isDark && styles.dropdownDark, dateTimeError && styles.inputError]}
            onPress={() => setShowDateTimePicker(true)}
          >
            <Text style={[styles.dropdownText, isDark && styles.dropdownTextDark]}>
              {formatDateTime(eventDateTime)}
            </Text>
            <MaterialIcons name="schedule" size={22} color={theme.colors.textSecondary} />
          </Pressable>
        )}
        {dateTimeError && <Text style={styles.errorText}>{dateTimeError}</Text>}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Spots available *</Text>
        <TextInput
          style={[
            styles.input,
            isDark && styles.inputDark,
            vacancyError && vacancyTouched && styles.inputError,
          ]}
          placeholder="e.g. 4"
          placeholderTextColor={theme.colors.textSecondary}
          value={vacancy}
          onChangeText={handleVacancyChange}
          onBlur={handleVacancyBlur}
          keyboardType="number-pad"
          maxLength={4}
        />
        {vacancyError && vacancyTouched && <Text style={styles.errorText}>{vacancyError}</Text>}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline, isDark && styles.inputDark]}
          placeholder="Notes, what to bring, level, etc."
          placeholderTextColor={theme.colors.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Who can join? (optional)</Text>
        <Pressable
          style={[styles.dropdown, isDark && styles.dropdownDark]}
          onPress={() => setSkillModalVisible(true)}
        >
          <Text
            style={[
              styles.dropdownText,
              isDark && styles.dropdownTextDark,
              !skillLevelOptionId && styles.dropdownPlaceholder,
            ]}
          >
            {skillLabel}
          </Text>
          <MaterialIcons name="keyboard-arrow-down" size={24} color={theme.colors.textSecondary} />
        </Pressable>

        <View style={styles.buttonRow}>
          <Pressable
            style={[
              styles.button,
              styles.buttonSecondary,
              isDark && styles.buttonSecondaryDark,
            ]}
            onPress={() => router.replace('/(tabs)/created-events')}
            disabled={isSubmitting}
          >
            <Text style={[styles.buttonTextSecondary, isDark && styles.buttonTextSecondaryDark]}>
              Cancel
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.button,
              !isSubmitting ? styles.buttonActive : styles.buttonDisabled,
              isSubmitting && styles.buttonDisabledDark,
            ]}
            onPress={handleSavePress}
            disabled={isSubmitting}
          >
            <Text
              style={[
                styles.buttonText,
                isSubmitting && styles.buttonTextDisabled,
                isSubmitting && isDark && styles.buttonTextDisabledDark,
              ]}
            >
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showSaveConfirm}
        title="Save changes"
        message={`Save changes to "${title || 'this event'}"?`}
        confirmLabel="Yes, save"
        cancelLabel="No"
        onConfirm={() => performSave()}
        onCancel={() => setShowSaveConfirm(false)}
        isDark={isDark}
      />

      {isSubmitting && (
        <View style={[styles.loaderOverlay]} pointerEvents="box-only">
          <View style={[styles.loaderBox, isDark && styles.loaderBoxDark]}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loaderText, isDark && styles.loaderTextDark]}>Saving…</Text>
          </View>
        </View>
      )}

      {/* Skill level modal */}
      <Modal
        visible={skillModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSkillModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setSkillModalVisible(false)}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>Who can join?</Text>
            <Pressable
              style={[
                styles.modalOption,
                isDark && styles.modalOptionDark,
                !skillLevelOptionId && styles.modalOptionSelected,
              ]}
              onPress={() => handleSkillSelect(null)}
            >
              <Text style={[styles.modalOptionText, isDark && styles.modalOptionTextDark]}>Any level</Text>
              {!skillLevelOptionId && <MaterialIcons name="check" size={22} color={theme.colors.primary} />}
            </Pressable>
            {skillLevelOptions.map((opt) => (
              <Pressable
                key={opt.id}
                style={[
                  styles.modalOption,
                  isDark && styles.modalOptionDark,
                  skillLevelOptionId === opt.id && styles.modalOptionSelected,
                ]}
                onPress={() => handleSkillSelect(opt.id)}
              >
                <Text style={[styles.modalOptionText, isDark && styles.modalOptionTextDark]}>
                  {opt.label}
                </Text>
                {skillLevelOptionId === opt.id && (
                  <MaterialIcons name="check" size={22} color={theme.colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {showDateTimePicker && !isWeb && Platform.OS === 'ios' && DateTimePickerNative && (
        <Modal visible transparent animationType="slide" onRequestClose={() => setShowDateTimePicker(false)}>
          <Pressable style={styles.modalOverlay} onPress={() => setShowDateTimePicker(false)}>
            <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
              <View style={styles.datePickerHeader}>
                <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>Date & time</Text>
                <Pressable onPress={() => setShowDateTimePicker(false)}>
                  <Text style={styles.doneText}>Done</Text>
                </Pressable>
              </View>
              <DateTimePickerNative
                value={eventDateTime}
                mode="datetime"
                display="spinner"
                onChange={handleDateTimeChange}
                minimumDate={new Date()}
              />
            </View>
          </Pressable>
        </Modal>
      )}
      {showDateTimePicker && !isWeb && Platform.OS === 'android' && DateTimePickerNative && (
        <DateTimePickerNative
          value={eventDateTime}
          mode="datetime"
          display="default"
          onChange={handleDateTimeChange}
          minimumDate={new Date()}
        />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  screenDark: { backgroundColor: theme.colors.backgroundDark },
  centered: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xxl,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
  subtitle: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.md,
  },
  subtitleDark: {
    color: theme.colors.textSecondaryDark,
  },
  label: {
    fontSize: theme.typography.caption,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  labelDark: { color: theme.colors.textDark },
  labelTop: { marginTop: theme.spacing.md },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
  },
  dropdownDark: { backgroundColor: theme.colors.surfaceDark, borderColor: theme.colors.borderDark },
  dropdownReadOnly: { opacity: 0.9 },
  dropdownText: { fontSize: theme.typography.body, color: theme.colors.text },
  dropdownTextDark: { color: theme.colors.textDark },
  dropdownPlaceholder: { color: theme.colors.textSecondary },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    fontSize: theme.typography.body,
    color: theme.colors.text,
  },
  inputDark: { backgroundColor: theme.colors.surfaceDark, borderColor: theme.colors.borderDark, color: theme.colors.textDark },
  inputError: { borderColor: theme.colors.error },
  inputMultiline: { minHeight: 88, paddingTop: theme.spacing.md },
  webDateTimeWrapper: { width: '100%', minWidth: 0, marginBottom: 0 },
  errorText: { fontSize: theme.typography.caption, color: theme.colors.error, marginTop: theme.spacing.xs },
  errorTextDark: { color: theme.colors.error },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.errorMuted,
    borderRadius: 14,
    marginHorizontal: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  errorBannerDark: { backgroundColor: 'rgba(185, 28, 28, 0.25)' },
  errorBannerText: { flex: 1, fontSize: theme.typography.body, color: theme.colors.error, fontWeight: '500' },
  errorDismiss: { padding: theme.spacing.xs },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  loaderBox: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: 20,
    alignItems: 'center',
    gap: theme.spacing.md,
    minWidth: 200,
  },
  loaderBoxDark: { backgroundColor: theme.colors.surfaceDark },
  loaderText: { fontSize: theme.typography.body, fontWeight: '600', color: theme.colors.text },
  loaderTextDark: { color: theme.colors.textDark },
  loadingText: { marginTop: theme.spacing.md, fontSize: theme.typography.body, color: theme.colors.textSecondary },
  loadingTextDark: { color: theme.colors.textSecondaryDark },
  backButton: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
  },
  backButtonText: { color: '#fff', fontWeight: '600' },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  button: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonActive: { backgroundColor: theme.colors.primary },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.colors.border,
  },
  buttonSecondaryDark: {
    borderColor: theme.colors.borderDark,
  },
  buttonTextSecondary: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  buttonTextSecondaryDark: { color: theme.colors.textDark },
  buttonDisabled: {
    backgroundColor: theme.colors.buttonDisabledBg,
    borderWidth: 1.5,
    borderColor: theme.colors.buttonDisabledBorder,
  },
  buttonDisabledDark: { backgroundColor: theme.colors.buttonDisabledBgDark, borderColor: theme.colors.buttonDisabledBorderDark },
  buttonText: { fontSize: theme.typography.body, fontWeight: '600', color: theme.colors.textDark },
  buttonTextDisabled: { color: theme.colors.buttonDisabledText },
  buttonTextDisabledDark: { color: theme.colors.buttonDisabledTextDark },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  modalContentDark: { backgroundColor: theme.colors.surfaceDark },
  modalTitle: { fontSize: theme.typography.title, fontWeight: '700', color: theme.colors.text, marginBottom: theme.spacing.md },
  modalTitleDark: { color: theme.colors.textDark },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: 12,
    marginBottom: theme.spacing.xs,
    backgroundColor: theme.colors.background,
  },
  modalOptionDark: { backgroundColor: theme.colors.backgroundDark },
  modalOptionSelected: { backgroundColor: theme.colors.primary + '20' },
  modalOptionText: { fontSize: theme.typography.body, color: theme.colors.text },
  modalOptionTextDark: { color: theme.colors.textDark },
  datePickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  doneText: { fontSize: theme.typography.body, fontWeight: '600', color: theme.colors.primary },
});
