"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { deleteProfile, guestHasProgress, signIn, switchProfile, useProfiles } from "@/lib/learn/store";
import { CheckIcon, CloseIcon, UserIcon } from "./Icons";

function ProfileSheet({ onClose }: { onClose: () => void }) {
  const ps = useProfiles();
  const [name, setName] = useState(""); const [err, setErr] = useState(""); const [adopt, setAdopt] = useState(false);
  const [del, setDel] = useState<string | null>(null);
  const [guestData] = useState(() => guestHasProgress());
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  const exists = ps.list.some((p) => p.name.toLowerCase() === name.trim().toLowerCase());
  const submit = (e: React.FormEvent) => { e.preventDefault(); const r = signIn(name, adopt && !exists); if (!r.ok) setErr(r.error ?? ""); else onClose(); };
  const activeName = ps.list.find((p) => p.id === ps.active)?.name;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-graphite/40 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="פרופיל" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="fade-up max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-canvas p-5 sm:rounded-3xl sm:p-7">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-semibold">הפרופיל שלי</h2><button type="button" onClick={onClose} aria-label="סגירה" className="rounded-full p-1.5 hover:bg-cream"><CloseIcon className="h-5 w-5" /></button></div>
        <p className="mb-4 text-sm text-ink-2">{activeName ? <>מחוברים כ<b className="font-semibold text-graphite">{activeName}</b>. ההתקדמות, הנקודות, הרצף והתוכניות נשמרים בפרופיל הזה.</> : "כרגע ללא פרופיל. ההתקדמות נשמרת באופן כללי במכשיר. כדי שלכל אחד יהיה פרופיל משלו, הזינו שם משתמש."}</p>

        <form onSubmit={submit} className="mb-5 space-y-3">
          <label htmlFor="pf-name" className="block text-sm text-ink-2">שם משתמש</label>
          <div className="flex gap-2"><input id="pf-name" autoFocus value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} maxLength={20} placeholder="למשל: נועה" className="min-w-0 flex-1 rounded-xl border border-hair bg-white px-3.5 py-2.5 text-base outline-none focus:border-graphite" /><button type="submit" disabled={!name.trim()} className="rounded-full bg-graphite px-5 py-2.5 text-sm font-medium text-canvas disabled:opacity-40">{exists ? "כניסה" : "יצירת פרופיל"}</button></div>
          {name.trim() && <p className="text-xs text-mute">{exists ? "יש כבר פרופיל בשם הזה, אפשר להיכנס אליו." : "פרופיל חדש ייווצר בשם הזה."}</p>}
          {!exists && guestData && name.trim() && !ps.active && <label className="flex items-start gap-2 text-sm text-ink-2"><input type="checkbox" checked={adopt} onChange={(e) => setAdopt(e.target.checked)} className="mt-1" />להעביר לפרופיל החדש את ההתקדמות והתוכניות שכבר יש במכשיר</label>}
          {err && <p role="alert" className="text-sm text-clay">{err}</p>}
        </form>

        {ps.list.length > 0 && (
          <div className="mb-5">
            <h3 className="mb-2 text-sm font-semibold">פרופילים במכשיר הזה</h3>
            <ul className="divide-y divide-hair rounded-2xl border border-hair bg-white">
              {ps.list.map((p) => { const on = p.id === ps.active; return (
                <li key={p.id} className="flex items-center gap-3 px-4 py-2.5">
                  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-graphite text-sm font-semibold text-canvas">{p.name[0].toUpperCase()}</span>
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  {on ? <span className="flex items-center gap-1 text-xs text-sage"><CheckIcon className="h-3.5 w-3.5" />פעיל</span> : <button type="button" onClick={() => { switchProfile(p.id); onClose(); }} className="rounded-full border border-hair px-3.5 py-1.5 text-sm hover:border-graphite">מעבר</button>}
                  {del === p.id ? <><button type="button" onClick={() => { deleteProfile(p.id); setDel(null); }} className="rounded-full bg-clay px-3 py-1.5 text-sm text-canvas">למחוק</button><button type="button" onClick={() => setDel(null)} className="text-sm text-mute">ביטול</button></> : <button type="button" onClick={() => setDel(p.id)} className="px-1 text-sm text-mute hover:text-clay" aria-label={`מחיקת הפרופיל ${p.name}`}>מחיקה</button>}
                </li>); })}
            </ul>
          </div>
        )}

        {ps.active && <button type="button" onClick={() => { switchProfile(null); onClose(); }} className="w-full rounded-full border border-hair bg-white py-3 text-sm font-medium hover:border-graphite">התנתקות</button>}
        <p className="mt-4 text-xs leading-relaxed text-mute">הפרופילים נשמרים רק בדפדפן הזה ואינם מוגנים בסיסמה, ולכן אין צורך להזין פרטים אישיים. לא מדובר במערכת חשבונות מאובטחת.</p>
      </div>
    </div>, document.body);
}

/** Opens the profile sheet. `labelled` shows the name next to the avatar (personal area); otherwise just the avatar (top bar). */
export function ProfileButton({ labelled = false }: { labelled?: boolean }) {
  const ps = useProfiles(); const [open, setOpen] = useState(false);
  const name = ps.ready ? ps.list.find((p) => p.id === ps.active)?.name : undefined;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={name ? `פרופיל: ${name}` : "פרופיל"} className={labelled ? "inline-flex items-center gap-2 rounded-full border border-hair bg-white px-4 py-2 text-sm transition hover:border-graphite" : "flex h-7 w-7 shrink-0 items-center sm:h-9 sm:w-9 justify-center rounded-full border border-hair bg-white/70 text-sm font-semibold transition hover:border-graphite"}>
        {name ? <span className={labelled ? "flex h-6 w-6 items-center justify-center rounded-full bg-graphite text-xs text-canvas" : ""}>{name[0].toUpperCase()}</span> : <UserIcon className="h-4 w-4" />}
        {labelled && <span>{name ? "החלפת פרופיל / התנתקות" : "יצירת פרופיל / כניסה"}</span>}
      </button>
      {open && <ProfileSheet onClose={() => setOpen(false)} />}
    </>
  );
}
