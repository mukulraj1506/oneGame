import { theme } from '@/constants/theme';
import { API_ENDPOINTS } from '@/constants/api';
import { useCurrentUser } from '@/context/CurrentUser';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  validateEventSport,
  validateEventLocation,
  validateEventVacancy,
  validateEventTitle,
} from '@/utils/validation';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator,
  Animated,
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

/** Default: tomorrow at 18:00 */
function getDefaultEventDateTime(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(18, 0, 0, 0);
  return d;
}

function formatDateTime(date: Date): string {
  return date.toLocaleString(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

/** ISO-8601 for backend: 2026-02-13T18:00:00 */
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

export interface OptionItem {
  id: string;
  type: string;
  label: string;
  value?: string;
}

export default function CreateEventScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { userId } = useCurrentUser();

  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [titleTouched, setTitleTouched] = useState(false);

  const [sportOptions, setSportOptions] = useState<OptionItem[]>([]);
  const [skillLevelOptions, setSkillLevelOptions] = useState<OptionItem[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [sportValue, setSportValue] = useState<string | null>(null);
  const [sportError, setSportError] = useState<string | null>(null);
  const [sportModalVisible, setSportModalVisible] = useState(false);

  const [location, setLocation] = useState('');
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationTouched, setLocationTouched] = useState(false);

  const [eventDateTime, setEventDateTime] = useState<Date>(getDefaultEventDateTime());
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
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const loaderOpacity = useRef(new Animated.Value(0)).current;
  const loaderScale = useRef(new Animated.Value(0.92)).current;
  const errorSlide = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0.9)).current;
  const submitAbortRef = useRef<AbortController | null>(null);
  const didShowSuccessRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      return () => {
        submitAbortRef.current?.abort();
        submitAbortRef.current = null;
      };
    }, [])
  );

  const handleTitleChange = useCallback(
    (value: string) => {
      setTitle(value);
      if (titleTouched) setTitleError(validateEventTitle(value));
    },
    [titleTouched]
  );

  const handleTitleBlur = useCallback(() => {
    setTitleTouched(true);
    setTitleError(validateEventTitle(title));
  }, [title]);

  const handleSportSelect = useCallback((value: string) => {
    setSportValue(value);
    setSportError(null);
    setSportModalVisible(false);
  }, []);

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

  const handleSkillSelect = useCallback((optionId: string | null) => {
    setSkillLevelOptionId(optionId);
    setSkillModalVisible(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [sportRes, skillRes] = await Promise.all([
          fetch(API_ENDPOINTS.options('sport')),
          fetch(API_ENDPOINTS.options('skill_level')),
        ]);
        if (cancelled) return;
        if (sportRes.ok && skillRes.ok) {
          const sportJson = (await sportRes.json()) as OptionItem[];
          const skillJson = (await skillRes.json()) as OptionItem[];
          setSportOptions(sportJson);
          setSkillLevelOptions(skillJson);
        }
      } finally {
        if (!cancelled) setOptionsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = useCallback(() => {
    setTitle('');
    setTitleError(null);
    setTitleTouched(false);
    setSportValue(null);
    setSportError(null);
    setLocation('');
    setLocationError(null);
    setLocationTouched(false);
    setEventDateTime(getDefaultEventDateTime());
    setDateTimeError(null);
    setVacancy('');
    setVacancyError(null);
    setVacancyTouched(false);
    setDescription('');
    setSkillLevelOptionId(null);
    setSubmitError(null);
    setShowSuccessMessage(false);
    errorSlide.setValue(0);
  }, [errorSlide]);

  const handleSubmit = useCallback(async () => {
    const titleErr = validateEventTitle(title);
    const sportErr = validateEventSport(sportValue ?? '');
    const locationErr = validateEventLocation(location);
    const vacancyErr = validateEventVacancy(vacancy);
    const now = Date.now();
    const dateTimeInPast = eventDateTime.getTime() <= now;
    setTitleError(titleErr);
    setSportError(sportErr);
    setLocationError(locationErr);
    setVacancyError(vacancyErr);
    setDateTimeError(dateTimeInPast ? 'Date & time must be in the future' : null);
    setTitleTouched(true);
    setLocationTouched(true);
    setVacancyTouched(true);
    if (titleErr || sportErr || locationErr || vacancyErr || dateTimeInPast) return;

    setSubmitError(null);
    setIsSubmitting(true);
    const controller = new AbortController();
    submitAbortRef.current = controller;

    const payload = {
      title: title.trim(),
      sportOptionId: sportValue,
      location: location.trim(),
      eventDateTime: toISO8601Local(eventDateTime),
      vacancy: parseInt(vacancy, 10),
      ...(description.trim() && { description: description.trim() }),
      ...(skillLevelOptionId && { skillLevelOptionId: skillLevelOptionId }),
    };

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const createdBy = userId ?? 'guest';
    if (createdBy) headers['X-User-Id'] = createdBy;

    try {
      const res = await fetch(API_ENDPOINTS.events, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(body || `Request failed (${res.status})`);
      }
      setShowSuccessMessage(true);
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return;
      const message = e instanceof Error ? e.message : 'Could not create event. Try again.';
      setSubmitError(message);
    } finally {
      submitAbortRef.current = null;
      setIsSubmitting(false);
    }
  }, [title, sportValue, location, vacancy, eventDateTime, description, skillLevelOptionId, userId]);

  if (showSuccessMessage) didShowSuccessRef.current = true;
  useFocusEffect(
    useCallback(() => {
      if (didShowSuccessRef.current) {
        didShowSuccessRef.current = false;
        resetForm();
      }
      return () => {};
    }, [resetForm])
  );

  const sportLabel = optionsLoading
    ? 'Loading…'
    : sportValue != null
      ? sportOptions.find((o) => o.id === sportValue)?.label ?? 'Select sport'
      : 'Select sport';
  const skillLabel =
    skillLevelOptionId != null
      ? skillLevelOptions.find((o) => o.id === skillLevelOptionId)?.label ?? 'Any level'
      : 'Any level';

  useEffect(() => {
    if (isSubmitting) {
      Animated.parallel([
        Animated.timing(loaderOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(loaderScale, {
          toValue: 1,
          useNativeDriver: true,
          friction: 8,
          tension: 80,
        }),
      ]).start();
    } else {
      loaderOpacity.setValue(0);
      loaderScale.setValue(0.92);
    }
  }, [isSubmitting, loaderOpacity, loaderScale]);

  useEffect(() => {
    if (submitError) {
      errorSlide.setValue(0);
      Animated.spring(errorSlide, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 100,
      }).start();
    }
  }, [submitError, errorSlide]);

  useEffect(() => {
    if (showSuccessMessage) {
      successScale.setValue(0.9);
      Animated.spring(successScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 80,
      }).start();
    }
  }, [showSuccessMessage, successScale]);

  if (showSuccessMessage) {
    const successAnimatedStyle = {
      transform: [{ scale: successScale }],
    };
    return (
      <View style={[styles.screen, isDark && styles.screenDark]}>
        <Animated.View style={[styles.successCard, isDark && styles.successCardDark, successAnimatedStyle]}>
          <View style={styles.successIconWrap}>
            <MaterialIcons name="check-circle" size={64} color={theme.colors.primary} />
          </View>
          <Text style={[styles.successTitle, isDark && styles.successTitleDark]}>
            Event created successfully
          </Text>
          <Text style={[styles.successMessage, isDark && styles.successMessageDark]}>
            You can see it in your created events or create another event.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.successButton,
              styles.successButtonPrimary,
              isDark && styles.successButtonDark,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => {
              // @ts-expect-error - (tabs)/created-events exists; typed routes regenerate on build
              router.push('/(tabs)/created-events');
            }}
            accessibilityLabel="View created events"
          >
            <MaterialIcons name="event" size={22} color={theme.colors.textDark} />
            <Text style={styles.successButtonText}>View created events</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.successButton,
              styles.successButtonSecondary,
              isDark && styles.successButtonSecondaryDark,
              pressed && styles.buttonPressed,
            ]}
            onPress={resetForm}
            accessibilityLabel="Create another event"
          >
            <MaterialIcons name="add-circle-outline" size={22} color={isDark ? theme.colors.textDark : theme.colors.primary} />
            <Text style={[styles.successButtonTextSecondary, isDark && styles.successButtonTextSecondaryDark]}>
              Create another event
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  const errorTranslateY = errorSlide.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
  const errorOpacity = errorSlide.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <KeyboardAvoidingView
      style={[styles.screen, isDark && styles.screenDark]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      {/* Error banner – fixed at top of screen */}
      {submitError && (
        <Animated.View
          style={[
            styles.errorTopBanner,
            isDark && styles.errorBannerDark,
            {
              paddingTop: insets.top + theme.spacing.sm,
              opacity: errorOpacity,
              transform: [{ translateY: errorTranslateY }],
            },
          ]}
          pointerEvents="box-none"
        >
          <View style={[styles.errorTopBannerInner, isDark && styles.errorTopBannerInnerDark]}>
            <MaterialIcons name="error-outline" size={24} color={theme.colors.error} />
            <Text
              style={[styles.errorBannerText, isDark && styles.errorBannerTextDark]}
              numberOfLines={2}
            >
              {submitError}
            </Text>
            <Pressable
              onPress={() => setSubmitError(null)}
              hitSlop={12}
              style={styles.errorDismiss}
              accessibilityLabel="Dismiss error"
            >
              <MaterialIcons
                name="close"
                size={22}
                color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
              />
            </Pressable>
          </View>
        </Animated.View>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
          Add a game or session so others can join.
        </Text>
        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>Event title *</Text>
        <TextInput
          style={[
            styles.input,
            isDark && styles.inputDark,
            titleError && titleTouched && styles.inputError,
          ]}
          placeholder="e.g. Evening doubles, Casual hit"
          placeholderTextColor={theme.colors.textSecondary}
          value={title}
          onChangeText={handleTitleChange}
          onBlur={handleTitleBlur}
          maxLength={80}
          accessibilityLabel="Event title"
        />
        {titleError && titleTouched && (
          <Text style={styles.errorText}>{titleError}</Text>
        )}
        {title.length > 0 && (
          <Text style={[styles.charCount, isDark && styles.charCountDark]}>
            {title.length}/80
          </Text>
        )}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
          Sport *
        </Text>
        <Pressable
          style={[
            styles.dropdown,
            isDark && styles.dropdownDark,
            sportError && styles.inputError,
          ]}
          onPress={() => !optionsLoading && setSportModalVisible(true)}
          disabled={optionsLoading}
          accessibilityLabel="Select sport"
        >
          <Text
            style={[
              styles.dropdownText,
              isDark && styles.dropdownTextDark,
              !sportValue && styles.dropdownPlaceholder,
            ]}
          >
            {sportLabel}
          </Text>
          <MaterialIcons
            name="keyboard-arrow-down"
            size={24}
            color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
          />
        </Pressable>
        {sportError && <Text style={styles.errorText}>{sportError}</Text>}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
          Venue / Location *
        </Text>
        <TextInput
          style={[
            styles.input,
            isDark && styles.inputDark,
            locationError && locationTouched && styles.inputError,
          ]}
          placeholder="e.g. Community Sports Center - Court 3"
          placeholderTextColor={theme.colors.textSecondary}
          value={location}
          onChangeText={handleLocationChange}
          onBlur={handleLocationBlur}
          autoCapitalize="words"
          accessibilityLabel="Event location"
        />
        {locationError && locationTouched && (
          <Text style={styles.errorText}>{locationError}</Text>
        )}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
          Date & time *
        </Text>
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
            accessibilityLabel="Date and time"
          >
            <Text style={[styles.dropdownText, isDark && styles.dropdownTextDark]}>
              {formatDateTime(eventDateTime)}
            </Text>
            <MaterialIcons
              name="schedule"
              size={22}
              color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
            />
          </Pressable>
        )}
        {dateTimeError && <Text style={styles.errorText}>{dateTimeError}</Text>}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
          Spots available *
        </Text>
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
          accessibilityLabel="Number of spots"
        />
        {vacancyError && vacancyTouched && (
          <Text style={styles.errorText}>{vacancyError}</Text>
        )}

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
          Description (optional)
        </Text>
        <TextInput
          style={[styles.input, styles.inputMultiline, isDark && styles.inputDark]}
          placeholder="Notes, what to bring, level, etc."
          placeholderTextColor={theme.colors.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          accessibilityLabel="Event description"
        />

        <Text style={[styles.label, isDark && styles.labelDark, styles.labelTop]}>
          Who can join? (optional)
        </Text>
        <Pressable
          style={[styles.dropdown, isDark && styles.dropdownDark]}
          onPress={() => setSkillModalVisible(true)}
          accessibilityLabel="Select skill level"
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
          <MaterialIcons
            name="keyboard-arrow-down"
            size={24}
            color={isDark ? theme.colors.textSecondaryDark : theme.colors.textSecondary}
          />
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            !isSubmitting ? styles.buttonActive : styles.buttonDisabled,
            isSubmitting && styles.buttonDisabledDark,
            pressed && !isSubmitting && styles.buttonPressed,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          accessibilityLabel={isSubmitting ? 'Creating event' : 'Create event'}
        >
          <Text
            style={[
              styles.buttonText,
              isSubmitting && styles.buttonTextDisabled,
              isSubmitting && isDark && styles.buttonTextDisabledDark,
            ]}
          >
            {isSubmitting ? 'Creating…' : 'Create event'}
          </Text>
        </Pressable>
      </ScrollView>

      {/* Loader overlay - on top when submitting */}
      {isSubmitting && (
        <Animated.View
          style={[styles.loaderOverlay, { opacity: loaderOpacity }]}
          pointerEvents="box-only"
        >
          <Animated.View
            style={[
              styles.loaderBox,
              isDark && styles.loaderBoxDark,
              { transform: [{ scale: loaderScale }] },
            ]}
          >
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loaderText, isDark && styles.loaderTextDark]}>
              Creating event…
            </Text>
          </Animated.View>
        </Animated.View>
      )}

      {/* Sport picker modal */}
      <Modal
        visible={sportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSportModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSportModalVisible(false)}
        >
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>
              Select sport
            </Text>
            {sportOptions.map((opt) => (
              <Pressable
                key={opt.id}
                style={[
                  styles.modalOption,
                  isDark && styles.modalOptionDark,
                  sportValue === opt.id && styles.modalOptionSelected,
                  sportValue === opt.id && isDark && styles.modalOptionSelectedDark,
                ]}
                onPress={() => handleSportSelect(opt.id)}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    isDark && styles.modalOptionTextDark,
                    sportValue === opt.id && styles.modalOptionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
                {sportValue === opt.id && (
                  <MaterialIcons name="check" size={22} color={theme.colors.primary} />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Skill level picker modal */}
      <Modal
        visible={skillModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSkillModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSkillModalVisible(false)}
        >
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>
              Who can join?
            </Text>
            <Pressable
              style={[
                styles.modalOption,
                isDark && styles.modalOptionDark,
                !skillLevelOptionId && styles.modalOptionSelected,
                !skillLevelOptionId && isDark && styles.modalOptionSelectedDark,
              ]}
              onPress={() => handleSkillSelect(null)}
            >
              <Text
                style={[
                  styles.modalOptionText,
                  isDark && styles.modalOptionTextDark,
                  !skillLevelOptionId && styles.modalOptionTextSelected,
                ]}
              >
                Any level
              </Text>
              {!skillLevelOptionId && (
                <MaterialIcons name="check" size={22} color={theme.colors.primary} />
              )}
            </Pressable>
            {skillLevelOptions.map((opt) => (
              <Pressable
                key={opt.id}
                style={[
                  styles.modalOption,
                  isDark && styles.modalOptionDark,
                  skillLevelOptionId === opt.id && styles.modalOptionSelected,
                  skillLevelOptionId === opt.id && isDark && styles.modalOptionSelectedDark,
                ]}
                onPress={() => handleSkillSelect(opt.id)}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    isDark && styles.modalOptionTextDark,
                    skillLevelOptionId === opt.id && styles.modalOptionTextSelected,
                  ]}
                >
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

      {/* Native date-time picker */}
      {showDateTimePicker && !isWeb && Platform.OS === 'ios' && DateTimePickerNative && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setShowDateTimePicker(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowDateTimePicker(false)}
          >
            <View
              style={[styles.modalContent, isDark && styles.modalContentDark]}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.datePickerHeader}>
                <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>
                  Date & time
                </Text>
                <Pressable onPress={() => setShowDateTimePicker(false)} hitSlop={12}>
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
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  screenDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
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
  labelDark: {
    color: theme.colors.textDark,
  },
  labelTop: {
    marginTop: theme.spacing.md,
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
    paddingHorizontal: theme.spacing.md,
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
  inputDark: {
    backgroundColor: theme.colors.surfaceDark,
    borderColor: theme.colors.borderDark,
    color: theme.colors.textDark,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  webDateTimeWrapper: {
    width: '100%',
    minWidth: 0,
    marginBottom: 0,
  },
  errorText: {
    fontSize: theme.typography.caption,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 1000,
  },
  errorTopBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1001,
    elevation: 1001,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  errorTopBannerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    paddingRight: theme.spacing.sm,
    backgroundColor: theme.colors.errorMuted,
    borderRadius: 14,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  errorTopBannerInnerDark: {
    backgroundColor: 'rgba(185, 28, 28, 0.25)',
  },
  loaderBox: {
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: 20,
    alignItems: 'center',
    gap: theme.spacing.md,
    minWidth: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  loaderBoxDark: {
    backgroundColor: theme.colors.surfaceDark,
  },
  loaderText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text,
  },
  loaderTextDark: {
    color: theme.colors.textDark,
  },
  errorBannerDark: {
    backgroundColor: theme.colors.errorMuted,
    borderLeftColor: theme.colors.error,
  },
  errorBannerText: {
    flex: 1,
    fontSize: theme.typography.body,
    color: theme.colors.error,
    fontWeight: '500',
  },
  errorBannerTextDark: {
    color: theme.colors.error,
  },
  errorDismiss: {
    padding: theme.spacing.xs,
  },
  successCard: {
    flex: 1,
    marginHorizontal: theme.spacing.lg,
    marginVertical: theme.spacing.xxl,
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: theme.spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  successCardDark: {
    backgroundColor: theme.colors.surfaceDark,
  },
  successIconWrap: {
    marginBottom: theme.spacing.lg,
  },
  successTitle: {
    fontSize: theme.typography.title,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  successTitleDark: {
    color: theme.colors.textDark,
  },
  successMessage: {
    fontSize: theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  successMessageDark: {
    color: theme.colors.textSecondaryDark,
  },
  successButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
  },
  successButtonDark: {
    backgroundColor: theme.colors.primaryDark,
  },
  successButtonPrimary: {
    marginTop: theme.spacing.lg,
  },
  successButtonSecondary: {
    marginTop: theme.spacing.md,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
  },
  successButtonSecondaryDark: {
    backgroundColor: 'transparent',
    borderColor: theme.colors.primaryDark,
  },
  successButtonText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.textDark,
  },
  successButtonTextSecondary: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  successButtonTextSecondaryDark: {
    color: theme.colors.primaryDark,
  },
  charCount: {
    fontSize: theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'right',
  },
  charCountDark: {
    color: theme.colors.textSecondaryDark,
  },
  inputMultiline: {
    minHeight: 88,
    paddingTop: theme.spacing.md,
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
    backgroundColor: theme.colors.background,
  },
  modalOptionDark: {
    backgroundColor: theme.colors.backgroundDark,
  },
  modalOptionSelected: {
    backgroundColor: theme.colors.primary + '20',
  },
  modalOptionSelectedDark: {
    backgroundColor: theme.colors.primaryDark + '40',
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
  datePickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  doneText: {
    fontSize: theme.typography.body,
    fontWeight: '600',
    color: theme.colors.primary,
  },
});
