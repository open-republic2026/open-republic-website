// What someone has written and not saved yet, kept in this browser (per person and per piece), so that closing the tab,
// losing the connection or having to sign in again loses nothing. It goes when they save or drop it, or after 30 days.
const DAYS = 30;
const PREFIX = 'cm-kept:';
const keyOf = (who, what) => `${PREFIX}${who}:${what}`;

export function readKept(who, what) {
  try {
    for (const k of Object.keys(localStorage).filter((x) => x.startsWith(PREFIX))) {
      const at = JSON.parse(localStorage.getItem(k) || '{}').at;
      if (!at || Date.now() - at > DAYS * 86400000) localStorage.removeItem(k);
    }
    return JSON.parse(localStorage.getItem(keyOf(who, what)) || 'null');
  } catch { return null; }
}
export function keep(who, what, data) {
  try { localStorage.setItem(keyOf(who, what), JSON.stringify({ ...data, at: Date.now() })); } catch { /* storage off or full */ }
}
export function forget(who, what) {
  try { localStorage.removeItem(keyOf(who, what)); } catch { /* storage off */ }
}
