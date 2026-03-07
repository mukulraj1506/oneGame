/**
 * API base URL for Sporty backend.
 * - Web / iOS Simulator: http://localhost:8080
 * - Android Emulator: http://10.0.2.2:8080
 * - Physical device: use your machine's LAN IP, e.g. http://192.168.1.x:8080
 */
export const API_BASE_URL =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) ||
  'http://localhost:8080';

export const API_ENDPOINTS = {
  events: `${API_BASE_URL}/api/events`,
  /** Upcoming events created by the given user id (for "My events" tab). */
  eventsCreatedBy: (userId: string) =>
    `${API_BASE_URL}/api/events?createdBy=${encodeURIComponent(userId)}`,
  /** Events the user is interested in / has joined (for "My events" interested tab). */
  eventsInterestedBy: (userId: string) =>
    `${API_BASE_URL}/api/events?interestedBy=${encodeURIComponent(userId)}`,
  /** Get one event by id. */
  eventById: (eventId: string) => `${API_BASE_URL}/api/events/${encodeURIComponent(eventId)}`,
  /** Update an event (PUT) or cancel (PATCH with body { status: "cancelled" }). Same URL. */
  eventUpdate: (eventId: string) => `${API_BASE_URL}/api/events/${encodeURIComponent(eventId)}`,
  /** Cancel: PATCH to event URL with body { status: "cancelled" }. */
  eventCancel: (eventId: string) => `${API_BASE_URL}/api/events/${encodeURIComponent(eventId)}`,
  users: `${API_BASE_URL}/api/users`,
  health: `${API_BASE_URL}/health`,
  options: (type: string) => `${API_BASE_URL}/api/options?type=${encodeURIComponent(type)}`,
} as const;
