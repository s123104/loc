import { useEffect, useState } from 'react';
import { buildStorageKey, migrateLegacyKey } from '../lib/storageKeys';

export function useUserLocalStorage<T>(
  email: string,
  baseKey: string,
  initial: T | (() => T),
  parse?: (raw: string) => T | null
) {
  const key = buildStorageKey(baseKey, email);

  const [value, setValue] = useState<T>(() => {
    migrateLegacyKey(baseKey, email);
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) {
        if (parse) {
          const parsed = parse(saved);
          if (parsed !== null) return parsed;
        } else {
          return JSON.parse(saved) as T;
        }
      }
    } catch {
      /* ignore corrupt storage */
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial;
  });

  useEffect(() => {
    migrateLegacyKey(baseKey, email);
  }, [baseKey, email]);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
