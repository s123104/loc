export interface AuthUser {
  email: string;
  displayName: string;
}

export const GUEST_EMAIL = 'guest@loc.demo';

const SESSION_KEY = 'loc_auth_session';

export function getSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed?.email || !parsed?.displayName) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(user: AuthUser): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function loginDemo(email: string, password: string): AuthUser {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) {
    throw new Error('請填寫電子郵件與密碼');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('請輸入有效的電子郵件格式');
  }
  const displayName = normalized.split('@')[0] || '使用者';
  return { email: normalized, displayName };
}

export function registerDemo(
  displayName: string,
  email: string,
  password: string,
  confirmPassword: string
): AuthUser {
  const name = displayName.trim();
  const normalized = email.trim().toLowerCase();
  if (!name || !normalized || !password || !confirmPassword) {
    throw new Error('請填寫所有欄位');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error('請輸入有效的電子郵件格式');
  }
  if (password.length < 6) {
    throw new Error('密碼至少 6 個字元');
  }
  if (password !== confirmPassword) {
    throw new Error('兩次密碼輸入不一致');
  }
  return { email: normalized, displayName: name };
}
