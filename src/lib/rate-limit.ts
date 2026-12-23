const MINUTE = 60_000;
const LIMIT = 5;
const BLOCK = 15 * MINUTE;
const MAX_KEYS = 10_000;

type Entry = { hits: number[]; blockedUntil: number };

// On globalThis, because separately bundled routes would each get their own copy of a module variable.
// shortcut: every server instance counts for itself; use a shared store such as Redis if there are several.
const store = globalThis as typeof globalThis & { rateLimits?: Map<string, Entry> };
const entries: Map<string, Entry> = (store.rateLimits ??= new Map());

/** Counts a request. Over 5 within a minute, the key is blocked for 15 minutes. */
export function isRateLimited(key: string, now = Date.now()) {
  const entry = entries.get(key) ?? { hits: [], blockedUntil: 0 };
  if (entry.blockedUntil > now) return true;

  entry.hits = entry.hits.filter((time) => time > now - MINUTE);
  entry.hits.push(now);
  const limited = entry.hits.length > LIMIT;
  if (limited) entry.blockedUntil = now + BLOCK;

  if (!entries.has(key) && entries.size >= MAX_KEYS) makeRoom(now);
  entries.set(key, entry);
  return limited;
}

/** Keeps memory bounded when requests come from very many addresses. */
function makeRoom(now: number) {
  for (const [key, { hits, blockedUntil }] of entries) {
    if (blockedUntil <= now && (hits.at(-1) ?? 0) <= now - MINUTE) entries.delete(key);
  }
  for (const key of entries.keys()) {
    if (entries.size < MAX_KEYS) break;
    entries.delete(key);
  }
}
