/**
 * Setup profile step data shapes. Add types for new steps here.
 */

export interface StepOneData {
  fullName: string;
  gender: string;
  birthday: Date | null;
  /** Optional profile photo URI (from image picker) */
  profileImageUri?: string | null;
}

export interface StepTwoData {
  userType: string;
  sportIds: string[];
}

/** sportId -> rating value from ratingOptions, or '' if none selected */
export interface StepThreeData {
  sportRatings: Record<string, string>;
}
