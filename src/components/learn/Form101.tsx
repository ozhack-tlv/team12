"use client";
import { useState } from "react";
import { Card, Note } from "./ui";
import { CheckIcon, AlertIcon } from "../Icons";

// Practice only. Nothing here is a real form, nothing is stored or sent, and no real details are needed.
type Field = { id: string; label: string; explain: string; options: string[]; answer: number; why: string };
const FIELDS: Field[] = [
  { id: "emp", label: "מצב העסקה", explain: "המעסיק צריך לדעת אם זו ההכנסה היחידה שלכם, כדי לחשב מס נכון.", options: ["זו העבודה היחידה שלי", "יש לי עוד מעסיק", "אני עובדת גם כעצמאית"], answer: 0, why: "נועה עובדת רק בבית הקפה." },
  { id: "other", label: "האם יש לך הכנסות נוספות?", explain: "הכנסות נוספות משפיעות על חישוב המס.", options: ["כן", "לא"], answer: 1, why: "לנועה אין הכנסה נוספת." },
  { id: "resident", label: "תושבת ישראל?", explain: "תושבות מקנה זכאות לנקודות זיכוי בסיסיות.", options: ["כן", "לא"], answer: 0, why: "נועה גרה בישראל." },
  { id: "family", label: "מצב משפחתי", explain: "משפיע על נקודות הזיכוי שמגיעות.", options: ["רווקה", "נשואה", "גרושה"], answer: 0, why: "נועה בת 16 ורווקה." },
  { id: "extra", label: "נקודות זיכוי מיוחדות (חיילת משוחררת, הורה וכו׳)", explain: "ממלאים רק אם באמת מגיע לכם. אל תסמנו ״ליתר ביטחון״.", options: ["אין לי", "יש לי"], answer: 0, why: "אף אחת מהנסיבות האלה לא חלה על נועה." },
];

export function Form101() {
  const [v, setV] = useState<Record<string, number>>({});
  const [decl, setDecl] = useState(false);
  const [checked, setChecked] = useState(false);
  const wrong = FIELDS.filter((f) => v[f.id] !== f.answer);
  const complete = FIELDS.every((f) => v[f.id] !== undefined) && decl;
  return (
    <Card className="space-y-6">
      <div className="rounded-2xl bg-cream p-4 text-sm leading-relaxed">
        <b>תרחיש:</b> נועה, בת 16, התחילה לעבוד בבית קפה. זו העבודה היחידה שלה, והיא רווקה, תושבת ישראל, ללא הכנסות נוספות. עזרו לה למלא את הטופס.
      </div>
      <div className="flex items-center justify-between border-b border-hair pb-3 text-sm"><b>טופס 101 (תרגול)</b><span className="text-mute">שם: נועה לדוגמה · ת״ז: מדומה</span></div>
      {FIELDS.map((f, i) => (
        <fieldset key={f.id} className="space-y-2.5">
          <legend className="text-[15px] font-medium"><span className="text-mute">{i + 1}.</span> {f.label}</legend>
          <p className="text-sm text-mute">{f.explain}</p>
          <div className="flex flex-wrap gap-2">
            {f.options.map((o, k) => {
              const on = v[f.id] === k;
              const mark = checked && on ? (k === f.answer ? "border-sage bg-[#e8f0eb]" : "border-clay bg-[#f7e7e0]") : on ? "border-graphite bg-graphite text-canvas" : "border-hair bg-white/70 hover:border-stone";
              return <button key={o} type="button" onClick={() => { setV((p) => ({ ...p, [f.id]: k })); setChecked(false); }} aria-pressed={on} className={`rounded-full border px-4 py-2 text-sm transition ${mark}`}>{o}</button>;
            })}
          </div>
          {checked && v[f.id] !== f.answer && <p className="text-sm text-clay">{v[f.id] === undefined ? "לא מולא." : "שימו לב:"} {f.why}</p>}
        </fieldset>
      ))}
      <label className="flex items-start gap-3 text-[15px]"><input type="checkbox" checked={decl} onChange={(e) => { setDecl(e.target.checked); setChecked(false); }} className="mt-1 h-5 w-5 accent-black" />אני מצהירה שהפרטים נכונים (בטופס אמיתי חותמים ומתארכים)</label>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => setChecked(true)} className="rounded-full bg-graphite px-6 py-3 text-sm font-medium text-canvas">בדיקת הטופס</button>
        {checked && (wrong.length === 0 && complete
          ? <span role="status" className="flex items-center gap-2 text-sm text-sage"><CheckIcon className="h-4 w-4" />הטופס מולא נכון</span>
          : <span role="status" className="flex items-center gap-2 text-sm text-clay"><AlertIcon className="h-4 w-4" />{!decl ? "חסרה הצהרה. " : ""}{wrong.length ? `${wrong.length} שדות לתיקון` : ""}</span>)}
      </div>
      <Note>זהו תרגול בלבד, בלי נתונים אמיתיים. הטופס הרשמי נמצא באתר רשות המסים, ובדרך כלל המעסיק נותן אותו ביום העבודה הראשון.</Note>
    </Card>
  );
}
