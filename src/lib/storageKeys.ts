import { GUEST_EMAIL } from './authSession';

export const STORAGE_KEYS = {
  CURRENT_TAB: 'loc_current_tab',
  TASKS: 'loc_tasks',
  HABITS: 'loc_habits',
  GOALS: 'loc_goals',
  BALANCE: 'loc_balance',
  QUOTES: 'loc_quotes',
  HOME_MODE: 'loc_home_mode',
  JOURNAL_LOGS: 'loc_journal_logs',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export function toUserKey(email: string): string {
  return email.trim().toLowerCase() || GUEST_EMAIL;
}

export function buildStorageKey(baseKey: string, email: string): string {
  return `${baseKey}:${toUserKey(email)}`;
}

export function migrateLegacyKey(baseKey: string, email: string): void {
  const namespaced = buildStorageKey(baseKey, email);
  if (localStorage.getItem(namespaced) !== null) return;
  const legacy = localStorage.getItem(baseKey);
  if (legacy !== null) {
    localStorage.setItem(namespaced, legacy);
  }
}

export function clearUserData(email: string): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(buildStorageKey(key, email));
  });
}
