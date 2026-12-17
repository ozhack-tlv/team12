import { BASICS } from "./lessons-basics";
import { GROW } from "./lessons-grow";
import { SMART } from "./lessons-smart";
import type { Lesson, Question, Track, TrackId, WidgetId } from "./types";
import type { State } from "./store";

export const TRACKS: Track[] = [
  { id: "basics", title: "הבסיס של הכסף", subtitle: "מאפס: בנק, עבודה ראשונה, טופס 101 ותלוש" },
  { id: "smart", title: "להתנהל חכם עם כסף", subtitle: "תקציב, חיסכון, קניות, חובות והונאות" },
  { id: "grow", title: "לגרום לכסף לעבוד בשבילי", subtitle: "השקעות, סיכון ותכנון לטווח ארוך" },
];
export const LESSONS: Lesson[] = [...BASICS, ...SMART, ...GROW];
export const getLesson = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsOf = (t: TrackId) => LESSONS.filter((l) => l.track === t);

export const QUESTIONS: Question[] = LESSONS.flatMap((l) => l.questions);
export const getQuestion = (id: string) => QUESTIONS.find((q) => q.id === id);
/** The inline check at the end of a lesson: its first two regular questions. */
export const checkQuestions = (l: Lesson) => l.questions.filter((q) => !q.challengeOnly).slice(0, 2);

export const WIDGET_META: Record<WidgetId, { title: string; keywords: string[] }> = {
  inflation: { title: "מחשבון אינפלציה וכוח קנייה", keywords: ["אינפלציה", "כוח קנייה", "מחשבון"] },
  wage: { title: "מחשבון שכר לפי גיל", keywords: ["שכר", "שכר מינימום", "כמה לשעה", "כמה אמורים לשלם לי", "מחשבון שכר", "שכר חודשי"] },
  budget: { title: "סימולטור תקציב", keywords: ["תקציב", "הכנסות והוצאות", "סימולטור"] },
  goal: { title: "מחשבון יעד חיסכון", keywords: ["יעד חיסכון", "חיסכון לטיול", "כמה לחסוך בחודש", "מחשבון חיסכון"] },
  unitprice: { title: "מחשבון מחיר ליחידה", keywords: ["מחיר ליחידה", "השוואת מחירים", "מבצע", "מה משתלם"] },
  subs: { title: "מחשבון עלות מנויים", keywords: ["מנויים", "עלות שנתית", "סטרימינג"] },
  compound: { title: "סימולטור ריבית דריבית", keywords: ["ריבית דריבית", "ריבית", "חיסכון ארוך", "מחשבון ריבית"] },
  loan: { title: "מחשבון הלוואה ותשלומים", keywords: ["הלוואה", "תשלומים", "ריבית על הלוואה", "מחשבון הלוואה"] },
  invest: { title: "סימולטור השקעות בכסף מדומה", keywords: ["סימולטור השקעות", "כסף מדומה", "הפסד", "תנודתיות"] },
  payslip: { title: "תלוש משכורת אינטראקטיבי", keywords: ["תלוש", "תלוש משכורת", "קריאת תלוש", "ברוטו", "נטו"] },
  payslipError: { title: "מצאו את הטעות בתלוש", keywords: ["טעות בתלוש", "בדיקת שכר", "בדיקת תלוש", "שעות"] },
  form101: { title: "תרגול טופס 101", keywords: ["טופס 101", "תרגול 101", "מילוי טופס"] },
  banks: { title: "השוואת חשבונות בנק לצעירים", keywords: ["השוואת בנקים", "איזה בנק", "בחירת בנק", "עמלות בנק"] },
};
export const widgetLesson = (w: WidgetId) => LESSONS.find((l) => l.blocks.some((b) => b.t === "widget" && b.id === w));

// ---- progress ----
export const isDone = (s: State, id: string) => !!s.done[id];
export const trackProgress = (s: State, t: TrackId) => {
  const ls = lessonsOf(t); const n = ls.filter((l) => s.done[l.id]).length;
  return { done: n, total: ls.length, pct: ls.length ? Math.round((n / ls.length) * 100) : 0 };
};
export const overallProgress = (s: State) => {
  const n = LESSONS.filter((l) => s.done[l.id]).length;
  return { done: n, total: LESSONS.length, pct: Math.round((n / LESSONS.length) * 100) };
};

/** The lesson that follows `id` in course order (same track first, then the next track), skipping completed ones. */
export function nextAfter(id: string, s: State): Lesson | undefined {
  const i = LESSONS.findIndex((l) => l.id === id);
  const ahead = LESSONS.slice(i + 1).find((l) => !s.done[l.id]);
  if (ahead) return ahead;
  return LESSONS.slice(0, Math.max(i, 0)).find((l) => !s.done[l.id]);
}
/** "Continue learning": exactly where the user stopped; if that lesson is complete, the one after it. */
export function nextLesson(s: State): Lesson | undefined {
  const last = s.last ? getLesson(s.last) : undefined;
  if (last) return s.done[last.id] ? nextAfter(last.id, s) : last;
  return LESSONS.find((l) => !s.done[l.id]);
}
