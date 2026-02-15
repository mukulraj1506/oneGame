/**
 * Profile / onboarding constants.
 * TODO: Replace with API responses when backend is ready (gender, user type, sports, rating levels).
 */

export interface GenderOption {
  value: string;
  label: string;
}

export interface SelectOption {
  value: string;
  label: string;
}

/** Placeholder – fetch from API and replace when ready */
export const GENDER_OPTIONS: GenderOption[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

/** User type: Player or Coach. Placeholder – fetch from API when ready */
export const USER_TYPE_OPTIONS: SelectOption[] = [
  { value: 'player', label: 'Player' },
  { value: 'coach', label: 'Coach' },
];

/** Sports. Placeholder – fetch from API when ready */
export const SPORT_OPTIONS: SelectOption[] = [
  { value: 'badminton', label: 'Badminton' },
  { value: 'cricket', label: 'Cricket' },
  { value: 'football', label: 'Football' },
  { value: 'tennis', label: 'Tennis' },
  { value: 'basketball', label: 'Basketball' },
];

/** Skill level options for the rating slider. Placeholder – fetch from API and pass as ratingOptions prop when ready */
export const RATING_OPTIONS: SelectOption[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];
