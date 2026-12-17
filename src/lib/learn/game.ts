// Gamification rules. Pure functions over State: XP, streak, personal greeting.
// Rewards understanding, consistency and curiosity. No penalties, no loss of progress, no real-money framing.
import { LESSONS, TRACKS, nextLesson, trackProgress } from "./catalog";
import { CONCEPT_NAMES } from "./concepts";
import type { State } from "./store";

export type Toast = { kind: "xp" | "streak"; text: string; sub?: string };

const DAY = 86_400_000;

// ---------- local dates ----------
const pad = (n: number) => String(n).padStart(2, "0");
export const localDate = (ms = Date.now()) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const addDays = (date: string, n: number) => { const [y, m, d] = date.split("-").map(Number); return localDate(new Date(y, m - 1, d + n).getTime()); };

// ---------- XP ----------
export function addXp(s: State, key: string, xp: number, label: string, out: Toast[]): State {
  if (s.awards[key]) return s; // every reward can be earned once, so repeating the same thing earns nothing
  out.push({ kind: "xp", text: `+${xp} XP`, sub: label });
  return { ...s, xp: s.xp + xp, awards: { ...s.awards, [key]: Date.now() } };
}

// ---------- streak ----------
export function streakOf(s: State, now = Date.now()): number {
  const t = localDate(now);
  let d = s.days[t] ? t : addDays(t, -1);
  if (!s.days[d]) return 0;
  let n = 0;
  for (let i = 0; i < 4000; i++) {
    if (s.days[d]) n++; else break;
    d = addDays(d, -1);
  }
  return n;
}
export const activeToday = (s: State, now = Date.now()) => !!s.days[localDate(now)];

const STREAK_REWARD: Record<number, number> = { 3: 5, 7: 10, 14: 20, 30: 40, 100: 100 };
/** Records one meaningful learning activity today (a lesson, a check answer, a challenge, practice). Just opening the site never counts. */
export function logDay(s: State, out: Toast[]): State {
  const t = localDate();
  let next = s;
  next = { ...next, days: { ...next.days, [t]: (next.days[t] ?? 0) + 1 } };
  const st = streakOf(next);
  if (st > next.best) next = { ...next, best: st };
  const bonus = STREAK_REWARD[st];
  if (bonus && !next.awards[`streak:${st}`]) {
    out.push({ kind: "streak", text: `${st} ימי למידה ברצף`, sub: `+${bonus} XP על התמדה` });
    next = { ...next, xp: next.xp + bonus, awards: { ...next.awards, [`streak:${st}`]: Date.now() } };
  }
  return next;
}

// ---------- understanding ----------
export const answerStats = (s: State) => { const a = Object.values(s.answered); const ok = a.filter((x) => x.ok).length; return { n: a.length, ok, acc: a.length ? ok / a.length : 0 }; };
export const masteredConcepts = (s: State) => Object.entries(s.concepts).filter(([, c]) => c.box >= 2 && c.wrong <= c.seen / 2).map(([id]) => id);
export const refreshConcepts = (s: State, now = Date.now()) => Object.entries(s.concepts).filter(([, c]) => c.box < 2 || c.due <= now).map(([id]) => id);

// ---------- personal greeting (always from real activity) ----------
export type Greeting = { title: string; line: string; href?: string; cta?: string };
export function greeting(s: State, now: number): Greeting {
  const name = s.profile.name?.trim();
  const hi = name ? `היי ${name}` : "היי";
  const week = now - 7 * DAY;
  const recent = LESSONS.filter((l) => (s.done[l.id] ?? 0) > week);
  const weekConcepts = new Set(recent.flatMap((l) => l.concepts));
  const old = Object.entries(s.concepts).filter(([, c]) => c.seen > 0 && now - c.last > 3 * DAY && c.due <= now).sort((a, b) => a[1].last - b[1].last)[0];
  const near = TRACKS.map((t) => ({ t, p: trackProgress(s, t.id) })).find((x) => x.p.pct >= 60 && x.p.pct < 100);
  const nl = nextLesson(s);
  const none = Object.keys(s.done).length === 0 && Object.keys(s.concepts).length === 0;

  if (none) return { title: hi, line: "זה המקום ללמוד על כסף בקצב שלך, בשיעורים של כמה דקות. מתחילים מהבסיס?", href: nl ? `/learn/${nl.id}` : undefined, cta: "לשיעור הראשון" };
  if (old) { const days = Math.floor((now - old[1].last) / DAY); return { title: hi, line: `עברו ${days} ימים מאז שלמדת על ${CONCEPT_NAMES[old[0]] ?? old[0]}. בוא נראה מה נשאר.`.replace("בוא", "בואו"), cta: "לאתגר היומי" }; }
  if (near) return { title: hi, line: `אתם קרובים לסיום ${near.t.title}: ${near.p.done} מתוך ${near.p.total} שיעורים.`, href: nl ? `/learn/${nl.id}` : undefined, cta: "להמשיך" };
  if (weekConcepts.size > 0) return { title: hi, line: `${weekConcepts.size === 1 ? "השבוע נלמד מושג פיננסי חדש אחד" : `השבוע נלמדו ${weekConcepts.size} מושגים פיננסיים חדשים`}${nl ? ". מוכנים לצעד הבא?" : "."}`, href: nl ? `/learn/${nl.id}` : undefined, cta: nl ? "לשיעור הבא" : undefined };
  const strong = masteredConcepts(s)[0];
  if (strong && nl) return { title: hi, line: `כבר מבינים את ${CONCEPT_NAMES[strong] ?? strong}. מוכנים להתקדם ל״${nl.title}״?`, href: `/learn/${nl.id}`, cta: "בואו נמשיך" };
  return { title: hi, line: "טוב לראות אתכם שוב. אפשר להמשיך מהמקום שעצרתם.", href: nl ? `/learn/${nl.id}` : undefined, cta: nl ? "להמשך" : undefined };
}
