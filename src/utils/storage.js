/** Safe localStorage wrapper (private mode / disabled storage never crashes the app). */
const PREFIX = 'kaueats.';

export function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable — preference simply won't persist */
  }
}

/** Raw string variants used for theme/lang (read by the inline script in index.html). */
export function readLocalRaw(key, fallback) {
  try {
    return localStorage.getItem(PREFIX + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalRaw(key, value) {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    /* ignore */
  }
}
