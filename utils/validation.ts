/**
 * Validation helpers. Add or change rules here for consistent validation across the app.
 */

const PHONE_DIGITS_MIN = 10;
const PHONE_DIGITS_MAX = 15;

/**
 * Normalizes phone input: strips non-digits and optional leading +.
 * Use for display/input formatting if needed.
 */
export function normalizePhoneInput(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Validates mobile number: 10–15 digits (no country code required in UI).
 * Returns error message or null if valid.
 */
export function validatePhone(raw: string): string | null {
  const digits = normalizePhoneInput(raw);
  if (digits.length === 0) return 'Enter your mobile number';
  if (digits.length < PHONE_DIGITS_MIN)
    return `Number must be at least ${PHONE_DIGITS_MIN} digits`;
  if (digits.length > PHONE_DIGITS_MAX)
    return `Number must be at most ${PHONE_DIGITS_MAX} digits`;
  return null;
}

/**
 * Validates OTP: exactly 6 digits. Returns error message or null if valid.
 */
export function validateOtp(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 0) return 'Enter the 6-digit code';
  if (digits.length !== 6) return 'Code must be 6 digits';
  return null;
}

const FULL_NAME_MIN_LENGTH = 2;

/**
 * Validates full name: non-empty, at least 2 characters (after trim).
 * Returns error message or null if valid.
 */
export function validateFullName(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) return 'Enter your full name';
  if (trimmed.length < FULL_NAME_MIN_LENGTH) return `Name must be at least ${FULL_NAME_MIN_LENGTH} characters`;
  return null;
}
