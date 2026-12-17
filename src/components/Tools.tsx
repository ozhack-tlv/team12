"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GLOSSARY } from "@/lib/learn/glossary";
import { norm } from "@/lib/learn/search";
import { getLesson } from "@/lib/learn/catalog";
import { Widget } from "./learn/Widgets";
import type { WidgetId } from "@/lib/learn/types";

const SRC = {
  boi: { t: "בנק ישראל", u: "https://www.boi.org.il" },
  gov: { t: "gov.il", u: "https://www.gov.il" },
  isa: { t: "רשות ניירות ערך", u: "https://www.isa.gov.il" },
};
const Sources = ({ keys }: { keys: (keyof typeof SRC)[] }) => (
  <p className="mt-4 text-xs text-mute">מקורות רשמיים לבדיקת מידע עדכני: {keys.map((k, i) => <span key={k}>{i > 0 && " · "}<a href={SRC[k].u} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{SRC[k].t}</a></span>)}. הקישורים לדפי הבית של הגופים, והחוקים וההטבות משתנים.</p>
);

const SIGNALS: { id: string; label: string; why: string; re: RegExp }[] = [
  { id: "urgent", label: "לחץ זמן", why: "הונאות דוחקות לפעול מהר כדי שלא תבדקו.", re: /דחוף|מיד|עכשיו|תוך \d+ (שעות|דקות)|אחרונה|הזדמנות אחרונה|לפני שיפוג|urgent/i },
  { id: "link", label: "קישור לא מוכר", why: "קישור בהודעה יכול להוביל לאתר מזויף שגונב פרטים.", re: /https?:\/\/|www\.|bit\.ly|tinyurl|קישור|לחצו כאן|לחץ כאן/i },
  { id: "secret", label: "בקשה לפרטים רגישים", why: "גוף אמיתי לא מבקש סיסמה, קוד אימות או פרטי כרטיס בהודעה.", re: /סיסמ|קוד|cvv|פרטי (כרטיס|אשראי|חשבון)|תעודת זהות|אימות|מספר כרטיס/i },
  { id: "pay", label: "בקשה להעביר כסף או לשלם מראש", why: "תשלום מראש תמורת פרס או שירות הוא סימן קלאסי להונאה.", re: /העבר|העבירו|שלמו|לשלם|דמי משלוח|תשלום מראש|ביט|bit |פייבוקס|ארנק/i },
  { id: "toogood", label: "הבטחה טובה מדי", why: "פרס, הכפלת כסף ותשואה מובטחת ללא סיכון אינם מציאותיים.", re: /זכית|פרס|הכפל|מובטח|בלי סיכון|ללא סיכון|ללא הפסד|רווח מהיר|אלפי שקלים|הזדמנות חד פעמית/i },
  { id: "imperson", label: "התחזות לגוף רשמי", why: "הונאות מתחזות לבנק, משטרה, רשות המסים או חברת שליחויות.", re: /בנק|משטרה|רשות המסים|מס הכנסה|ביטוח לאומי|חבילה|שליח|דואר|חברת האשראי/i },
  { id: "secrecy", label: "בקשה לא לספר לאחרים", why: "הונאה מנסה לבודד אתכם כדי שלא תתייעצו.", re: /אל תספר|אל תגלה|בסוד|רק בינינו|אל תתקשר/i },
  { id: "friend", label: "בקשה ״מחבר״ במצוקה", why: "חשבון של חבר יכול להיפרץ. תמיד כדאי לוודא בשיחה.", re: /במצוקה|תעביר לי|תשלח לי כסף|נתקעתי|הלוואה קטנה/i },
];
function Scam() {
  const [text, setText] = useState("");
  const hits = useMemo(() => SIGNALS.filter((s) => s.re.test(text)), [text]);
  const level = hits.length >= 3 ? "high" : hits.length >= 1 ? "mid" : "low";
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-2">הדביקו הודעה שקיבלתם (בלי פרטים אישיים), והכלי יסמן סימני אזהרה נפוצים. זה כלי עזר ולא פסק דין: חוסר סימנים לא מבטיח שההודעה בטוחה.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={1500} aria-label="הודעה לבדיקה" placeholder="למשל: ״דחוף! זיהינו פעילות חשודה בחשבונך, לחצו על הקישור ואמתו את הקוד שקיבלתם״" className="w-full resize-none rounded-2xl border border-hair bg-white p-4 text-base outline-none focus:border-graphite" />
      {text.trim().length > 5 && (
        <div role="status" className={`fade-up rounded-2xl p-4 text-sm ${level === "high" ? "bg-clay/10 text-[#8a4a2e]" : level === "mid" ? "bg-gold/15 text-[#7a5d1f]" : "bg-sage/10 text-[#2f5a45]"}`}>
          <p className="mb-2 font-semibold">{level === "high" ? `נמצאו ${hits.length} סימני אזהרה: סביר מאוד שזו הונאה` : level === "mid" ? `נמצא סימן אזהרה אחד: כדאי לבדוק לפני שמגיבים` : "לא נמצאו סימני אזהרה ברורים, אבל תמיד כדאי לוודא בערוץ רשמי"}</p>
          <ul className="space-y-1.5">{hits.map((h) => <li key={h.id}><b>{h.label}:</b> {h.why}</li>)}</ul>
          {hits.length > 0 && <p className="mt-3 border-t border-current/20 pt-3">מה עושים: לא לוחצים ולא משיבים. פונים לגוף דרך אפליקציה או מספר רשמי. אם כבר הזנתם פרטים, פנו לבנק לחסימה מיד, ושקלו לדווח.</p>}
        </div>
      )}
      <Sources keys={["boi", "gov"]} />
    </div>
  );
}

function Glossary() {
  const [q, setQ] = useState("");
  const list = useMemo(() => { const n = norm(q); return n ? GLOSSARY.filter((t) => norm(t.term + " " + t.def).includes(n)) : GLOSSARY; }, [q]);
  return (
    <div className="space-y-4">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="חפשו מושג…" aria-label="חיפוש במילון" className="w-full rounded-full border border-hair bg-white px-5 py-3 text-base outline-none focus:border-graphite" type="search" />
      <ul className="divide-y divide-hair rounded-2xl border border-hair bg-white">
        {list.map((t) => <li key={t.term} className="p-4"><div className="font-semibold">{t.term}</div><p className="text-sm text-ink-2">{t.def}</p>{t.lesson && getLesson(t.lesson) && <Link href={`/learn/${t.lesson}`} className="mt-1 inline-block text-xs underline underline-offset-2">לשיעור: {getLesson(t.lesson)!.title}</Link>}</li>)}
        {list.length === 0 && <li className="p-4 text-sm text-mute">לא נמצא מושג כזה. אפשר לשאול את Before AI.</li>}
      </ul>
    </div>
  );
}

const Widgetized = ({ id, note, keys }: { id: WidgetId; note?: string; keys?: (keyof typeof SRC)[] }) => <div className="space-y-3">{note && <p className="text-sm text-ink-2">{note}</p>}<Widget id={id} />{keys && <Sources keys={keys} />}</div>;
const GuideLink = ({ lesson, text, keys }: { lesson: string; text: string; keys: (keyof typeof SRC)[] }) => (
  <div className="space-y-3"><p className="text-sm leading-relaxed text-ink-2">{text}</p><Link href={`/learn/${lesson}`} className="inline-block rounded-full bg-graphite px-6 py-3 text-sm font-medium text-canvas">למדריך: {getLesson(lesson)?.title}</Link><Sources keys={keys} /></div>
);

const TOOLS: { id: string; title: string; desc: string; render: () => React.ReactNode }[] = [
  { id: "compound", title: "סימולטור ריבית דריבית", desc: "איך זמן והתמדה משנים את התוצאה", render: () => <Widgetized id="compound" note="תוצאות הסימולציה הן המחשה, לא תחזית." /> },
  { id: "bank-guide", title: "מדריך: חשבון בנק ראשון", desc: "מה צריך, מה לבדוק ואיך משווים", render: () => <GuideLink lesson="first-bank" text="מדריך שלב אחר שלב לפתיחת חשבון, כולל מה לשאול בבנק ומה הבדל בין סוגי כרטיסים. לקטינים יש לרוב תנאים מיוחדים, ולכן בדקו בבנק עצמו." keys={["boi"]} /> },
  { id: "work-guide", title: "מדריך: זכויות בעבודה ראשונה", desc: "שכר, שעות, תלוש וזכויות נוער", render: () => <GuideLink lesson="first-job" text="מה מגיע לכם כעובדים צעירים, מה לבדוק לפני שמתחילים, ואיך מוודאים שמשלמים נכון. נתונים כמו שכר מינימום משתנים, ולכן בדקו אותם באתר הרשמי." keys={["gov"]} /> },
  { id: "scam", title: "בודק הונאות", desc: "הדביקו הודעה וראו סימני אזהרה", render: () => <Scam /> },
  { id: "glossary", title: "מילון מושגים", desc: "חיפוש מהיר בהגדרות קצרות", render: () => <Glossary /> },
];

export function Tools() {
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { const h = window.location.hash.slice(1); if (TOOLS.some((t) => t.id === h)) setOpen(h); }, []);
  const pick = (id: string | null) => { setOpen(id); history.replaceState(null, "", id ? `#${id}` : window.location.pathname); };
  const tool = TOOLS.find((t) => t.id === open);
  return (
    <main className="mx-auto max-w-2xl px-5 pb-6 pt-10">
      {tool ? (
        <div className="fade-up">
          <button type="button" onClick={() => pick(null)} className="mb-5 text-sm text-mute underline underline-offset-4">חזרה לארגז הכלים</button>
          <h1 className="mb-5 text-3xl font-semibold tracking-tight">{tool.title}</h1>
          <div className="rounded-3xl border border-hair bg-white/70 p-5 sm:p-6">{tool.render()}</div>
        </div>
      ) : (
        <>
          <h1 className="text-4xl font-semibold tracking-tight">ארגז כלים</h1>
          <p className="mt-3 mb-8 text-lg text-mute">כלים לחיים האמיתיים: מחשבים, בודקים ומבינים לפני שמחליטים.</p>
          <div className="grid gap-3 sm:grid-cols-2">{TOOLS.map((t) => <button key={t.id} type="button" onClick={() => pick(t.id)} className="rounded-3xl border border-hair bg-white/80 p-5 text-start transition hover:border-graphite"><div className="mb-1 font-semibold">{t.title}</div><div className="text-sm text-mute">{t.desc}</div></button>)}</div>
        </>
      )}
    </main>
  );
}
