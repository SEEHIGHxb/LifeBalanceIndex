// week.js - what was done in the week's mini apps (#/week), one dated entry at a time: a day of slow breaths, minutes
// moved and how hard, a note in the jar, a bowl for someone you spent time with (their kind, never a name). The dates let a week be closed late and still count its own Monday to Sunday.
// Pure: no DOM, no storage, no words. Every function returns a new log and leaves the one it was given alone.

export const MOVE_KINDS = Object.freeze(["walk", "mod", "vig"]);
export const BOWL_KINDS = Object.freeze(["family", "friend", "work", "other"]);
export const MOST_BOWLS = 30;   // in one week, when it is put right at its closing
const FIELD_OF = { vig: "weeklyVigorous", mod: "weeklyModerate", walk: "weeklyWalking" };
// The largest one entry may hold: a day's minutes, and the largest Thai note.
const MOST = { breathe: 1, move: 600, jar: 1000, bowl: 1 };
const KEEP_DAYS = 42;
export const WEEK_LOG_LIMIT = 800;
const DAYS = 7;
const MONTH_IN_WEEKS = 52 / 12;
const JAR_WEEKS = 4;

const shifted = (date, by) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + by);
export const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const mondayOf = (date) => shifted(date, -((date.getDay() + 6) % DAYS));
export const daysFrom = (monday) => Array.from({ length: DAYS }, (_, i) => dayKey(shifted(monday, i)));

// The Monday of the week that closing now would close. The review opens on Sunday, the last day of its week, and stays
// open to the Saturday after (season.js reviewWeekKey), so six days back is always inside the week being closed.
export const closingMonday = (now) => mondayOf(shifted(now, -(DAYS - 1)));

function isDay(on) {
  if (typeof on !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(on)) return false;
  const [y, m, d] = on.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d)) === on;
}

// An entry as the app writes it, or null. An imported log goes through the same gate.
function entryOf(raw) {
  if (!raw || typeof raw !== "object" || !isDay(raw.on) || typeof raw.type !== "string" || !Object.hasOwn(MOST, raw.type)) return null;
  const { on, type } = raw;
  if (type === "breathe") return { on, type, n: 1 };
  if (type === "bowl") return BOWL_KINDS.includes(raw.who) ? { on, type, n: 1, who: raw.who } : null;
  const n = Math.round(Number(raw.n));
  if (!(n > 0 && n <= MOST[type])) return null;
  if (type === "jar") return { on, type, n };
  return MOVE_KINDS.includes(raw.how) ? { on, type, n, how: raw.how } : null;
}

export const sanitizeWeekLog = (raw) => Array.isArray(raw) ? raw.slice(-WEEK_LOG_LIMIT).map(entryOf).filter(Boolean) : [];

export function logged(log, what, now) {
  const entry = entryOf({ ...what, on: dayKey(now) });
  if (!entry || (entry.type === "breathe" && log.some(e => e.type === "breathe" && e.on === entry.on))) return log;
  const since = dayKey(shifted(now, -KEEP_DAYS));
  return [...log.filter(e => e.on >= since), entry].slice(-WEEK_LOG_LIMIT);
}

// The latest entry of a kind, taken back out of its week.
export function withoutLast(log, type, monday) {
  const days = daysFrom(monday);
  const at = log.findLastIndex(e => e.type === type && days.includes(e.on));
  return at < 0 ? log : log.filter((_, i) => i !== at);
}

// A day of breathing, put right when the week is closed.
export function breathed(log, on, yes) {
  const rest = log.filter(e => !(e.type === "breathe" && e.on === on));
  const entry = yes ? entryOf({ on, type: "breathe" }) : null;
  return entry ? [...rest, entry] : rest;
}

// The week's bowls, put right when it is closed: the latest go first, and one more is for someone else, on its Sunday.
export function bowlsSet(log, n, monday) {
  const want = Math.max(0, Math.min(MOST_BOWLS, Math.round(Number(n)) || 0));
  const have = weekTotals(log, monday).bowls.length;
  if (want >= have) return [...log, ...Array.from({ length: want - have }, () => ({ on: daysFrom(monday).at(-1), type: "bowl", n: 1, who: "other" }))];
  return Array.from({ length: have - want }).reduce((rest) => withoutLast(rest, "bowl", monday), log);
}

const sum = (entries) => entries.reduce((n, e) => n + e.n, 0);

export function weekTotals(log, monday) {
  const days = daysFrom(monday);
  const mine = (log || []).filter(e => days.includes(e.on));
  const of = (type) => mine.filter(e => e.type === type);
  const moves = of("move");
  const did = days.map(d => of("breathe").some(e => e.on === d));
  return {
    days: did,
    breathing: did.filter(Boolean).length,
    moving: sum(moves),
    kinds: Object.fromEntries(MOVE_KINDS.map(how => {
      const some = moves.filter(e => e.how === how);
      const on = days.map(d => some.some(e => e.on === d));
      return [how, { on, days: on.filter(Boolean).length, total: sum(some) }];
    })),
    jar: sum(of("jar")),
    notes: of("jar").map(e => e.n),
    bowls: of("bowl").map(e => e.who)
  };
}

// The review's six activity answers (days of each kind, and the minutes on such a day), or null when nothing was
// logged: no entry is not the same as no movement, so last week's answers stay in the boxes.
export function activityFrom(totals) {
  if (!totals.moving) return null;
  return Object.fromEntries(Object.entries(FIELD_OF).flatMap(([how, field]) => {
    const { days, total } = totals.kinds[how];
    return [[`${field}Days`, days], [`${field}Mins`, days ? Math.round(total / days) : 0]];
  }));
}

// A month's savings, from four jars in a row: this week's and the last three closed. Fewer would guess: someone who
// saves on payday puts the whole month in one week's jar.
export function jarMonth(reviews, jar) {
  const before = (reviews || []).slice(-(JAR_WEEKS - 1)).map(r => (r.goals || []).find(g => g.templateId === "jar")?.value);
  if (before.length < JAR_WEEKS - 1 || !before.every(Number.isFinite)) return null;
  return Math.round(((before.reduce((a, b) => a + b, 0) + jar) / JAR_WEEKS) * MONTH_IN_WEEKS / 10) * 10;
}
