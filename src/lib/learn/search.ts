import { LESSONS, WIDGET_META, widgetLesson } from "./catalog";
import type { WidgetId } from "./types";
import { VIDEOS } from "./videos";

export type Hit = { id: string; kind: "lesson" | "guide" | "calculator" | "video"; title: string; href: string; snippet?: string; quick?: string; score: number };

const STOP = new Set(["אני", "אנו", "אנחנו", "את", "אתה", "הוא", "היא", "של", "עם", "על", "אם", "יש", "לי", "לך", "זה", "זו", "זאת", "מה", "איך", "למה", "כמה", "מתי", "איפה", "האם", "רוצה", "רוצים", "צריך", "צריכה", "בת", "בן", "אמורים", "אמור", "אמורה", "גם", "או", "לא", "כן", "כל", "פעם", "עוד", "אחרי", "לפני", "מן", "אל", "כדי", "היה", "להיות", "ל", "ב", "ה", "ש", "יודע", "יודעת", "אפשר", "בעצם", "פשוט"]);

const niqqud = /[֑-ׇ]/g;
export const norm = (s: string) => s.replace(niqqud, "").replace(/["'״׳”“]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").toLowerCase().trim();

function tokens(q: string): string[] {
  return norm(q).split(/\s+/).filter((t) => t && !STOP.has(t) && !/^\d+$/.test(t));
}
// Hebrew prefixes (ו ה ב ל מ כ ש): try the raw word and a stripped version.
const variants = (t: string) => { const v = new Set([t]); let cur = t; for (let i = 0; i < 2 && cur.length > 3 && "והבלמכש".includes(cur[0]); i++) { cur = cur.slice(1); v.add(cur); } return [...v]; };
const match = (t: string, word: string) => (t.length >= 2 && word.length >= 2) && (word === t || (t.length >= 3 && (word.startsWith(t) || t.startsWith(word) && word.length >= 3)));

type Doc = { id: string; kind: Hit["kind"]; title: string; href: string; hook?: string; quick?: string; keys: string[] };
const DOCS: Doc[] = [
  ...VIDEOS.map<Doc>((v) => ({ id: `v-${v.id}`, kind: "video", title: `מיקרו-שיעור: ${v.title}`, href: `/learn/${v.lesson}#v-${v.id}`, hook: v.scenes[0].caption, keys: v.keywords })),
  ...LESSONS.map<Doc>((l) => ({ id: l.id, kind: l.kind, title: l.title, href: `/learn/${l.id}`, hook: l.hook, quick: l.quick, keys: l.keywords })),
  ...(Object.keys(WIDGET_META) as WidgetId[]).flatMap<Doc>((w) => { const l = widgetLesson(w); return l ? [{ id: `w-${w}`, kind: "calculator", title: WIDGET_META[w].title, href: `/learn/${l.id}#w-${w}`, keys: WIDGET_META[w].keywords }] : []; }),
];
const prep = (d: Doc) => ({ d, title: norm(d.title).split(/\s+/), keys: d.keys.flatMap((k) => norm(k).split(/\s+/)), phrases: d.keys.map(norm), body: norm(`${d.hook ?? ""} ${d.quick ?? ""}`).split(/\s+/) });
const INDEX = DOCS.map(prep);

export function search(query: string, limit = 6): Hit[] {
  const toks = tokens(query);
  if (!toks.length) return [];
  const q = norm(query);
  const hits: Hit[] = [];
  for (const { d, title, keys, phrases, body } of INDEX) {
    let score = 0;
    // Whole-phrase match against a keyword phrase is the strongest signal (e.g. "טופס 101", "מה זה מע״מ").
    for (const p of phrases) if (p.length > 3 && q.includes(p)) score += 6;
    for (const t of toks) {
      const vs = variants(t);
      if (vs.some((v) => title.some((w) => match(v, w)))) score += 3;
      if (vs.some((v) => keys.some((w) => match(v, w)))) score += 2;
      else if (vs.some((v) => body.some((w) => match(v, w)))) score += 1;
    }
    if (score > 0) hits.push({ id: d.id, kind: d.kind, title: d.title, href: d.href, snippet: d.hook, quick: d.quick, score });
  }
  hits.sort((a, b) => b.score - a.score);
  // Drop weak matches relative to the best one, so a common word like "כסף" doesn't add noise.
  return hits.filter((h) => h.score >= hits[0].score * 0.4).slice(0, limit);
}
