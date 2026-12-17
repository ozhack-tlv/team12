import { LESSONS, QUESTIONS } from "./catalog";
import type { Question } from "./types";
import type { State } from "./store";

const DAY = 86_400_000;

export const INTRO_QUESTIONS: Question[] = [
  { id: "intro-1", concept: "intro", prompt: "חבר אומר: ״יש לי הרבה הכנסה, אז אני לא צריך לעקוב אחרי ההוצאות.״ מה הבעיה בגישה הזו?", options: ["אין בעיה, הכנסה גבוהה פותרת הכל", "בלי מעקב אי אפשר לדעת לאן הכסף הולך, ואפשר להגיע למינוס גם עם הכנסה גבוהה", "מעקב הוא רק לעשירים"], answer: 1, explain: "יציבות כלכלית נובעת מהבנת ההוצאות, לא רק מגובה ההכנסה." },
  { id: "intro-2", concept: "intro", prompt: "מה מבין הבאים הוא הסיבה המרכזית לחסוך גם סכום קטן באופן קבוע?", options: ["סכום קטן לא משנה", "ההרגל נבנה, והסכום מצטבר לאורך זמן", "חיסכון קטן מבטל אינפלציה"], answer: 1, explain: "עקביות בונה הרגל, והזמן עושה את השאר." },
  { id: "intro-3", concept: "intro", prompt: "מוצר ״במבצע מיוחד, רק היום״ מושך אתכם. מה השאלה הכי חשובה לפני שקונים?", options: ["האם זה נראה זול", "האם הייתי קונה אותו גם בלי המבצע, ומה הוא עושה לתקציב שלי", "כמה חברים קנו"], answer: 1, explain: "מבצע הוא טכניקת מכירה. ההחלטה צריכה להיות לפי צורך ותקציב." },
];

/** Priority: overdue and previously-wrong concepts first. */
function priority(s: State, concept: string, now: number) {
  const c = s.concepts[concept];
  const overdueDays = Math.max(0, (now - c.due) / DAY);
  return c.wrong * 3 + overdueDays + (c.box === 0 ? 5 : 0) - c.box * 0.5 + (now - c.last) / DAY / 10;
}

export type Challenge = { questions: Question[]; intro: boolean };

/** Picks 3-5 questions across tracks, preferring weak/overdue concepts and a different question than last time. */
export function buildChallenge(s: State, now = Date.now()): Challenge {
  const learned = Object.keys(s.concepts);
  if (learned.length === 0) return { questions: INTRO_QUESTIONS, intro: true };

  const ranked = [...learned].sort((a, b) => priority(s, b, now) - priority(s, a, now));
  const picked: Question[] = [];
  const used = new Set<string>();
  const want = Math.min(5, Math.max(3, ranked.length));
  for (const concept of ranked) {
    if (picked.length >= want) break;
    const pool = QUESTIONS.filter((q) => q.concept === concept);
    if (!pool.length) continue;
    const last = s.concepts[concept].lastQ;
    // Prefer an untried / different question, so the same principle is tested from a new angle.
    const fresh = pool.filter((q) => q.id !== last && !s.answered[q.id]);
    const other = pool.filter((q) => q.id !== last);
    const choice = (fresh[0] ?? other[0] ?? pool[0]);
    picked.push(choice); used.add(choice.id);
  }
  // With few concepts, top up with other questions from the lessons the user already worked on.
  if (picked.length < 3) {
    const touchedLessons = LESSONS.filter((l) => l.concepts.some((c) => learned.includes(c)));
    for (const l of touchedLessons) for (const q of l.questions) { if (picked.length >= 3) break; if (!used.has(q.id)) { picked.push(q); used.add(q.id); } }
  }
  return { questions: picked, intro: false };
}

/** Retention is a measure of review state, separate from course completion. */
export function retention(s: State, now: number) {
  const cs = Object.entries(s.concepts);
  if (!cs.length) return { pct: 0, strong: [] as string[], weak: [] as string[], count: 0 };
  const strong: string[] = [], weak: string[] = [];
  let sum = 0;
  for (const [id, c] of cs) {
    const overdue = now > c.due && c.box > 0;
    const eff = Math.max(0, Math.min(c.box, 5) - (overdue ? 1 : 0));
    sum += eff / 5;
    // "Refresh" only for concepts answered wrong or past their review date; newly learned ones are simply in progress.
    if (eff >= 3) strong.push(id); else if (c.box === 0 || overdue) weak.push(id);
  }
  return { pct: Math.round((sum / cs.length) * 100), strong, weak, count: cs.length };
}
export const dueCount = (s: State, now: number) => Object.values(s.concepts).filter((c) => c.due <= now).length;
