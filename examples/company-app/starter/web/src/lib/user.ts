/**
 * Who is making the request. The app has no sign-in, so each browser gets a random ID the
 * first time it loads the app and keeps it in localStorage. api() sends it as `X-User-Id` on
 * every request, so a percentage rollout or an experiment treats this browser as one user.
 *
 * It's a label, not proof of identity: anyone can send any value. If the app gets real
 * sign-in, the frontend-proxy sets `X-User-Id` from the signed-in user and drops whatever the
 * browser sent, and no service has to change.
 */
const STORAGE_KEY = 'company.userId';

let current: string | undefined;

export function userId(): string {
  if (current) return current;
  try {
    current = localStorage.getItem(STORAGE_KEY) ?? undefined;
    if (!current) {
      current = newId();
      localStorage.setItem(STORAGE_KEY, current);
    }
  } catch {
    // Storage can be unavailable (blocked by privacy settings, or outside a browser). The ID
    // then lasts until the page reloads.
    current ??= newId();
  }
  return current;
}

function newId(): string {
  // crypto.randomUUID() would be neater, but browsers only provide it over HTTPS or on
  // localhost. getRandomValues() works everywhere.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
