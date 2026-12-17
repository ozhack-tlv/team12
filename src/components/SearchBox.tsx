"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { search } from "@/lib/learn/search";
import { CloseIcon, SearchIcon } from "./Icons";

const KIND: Record<string, string> = { lesson: "שיעור", guide: "מדריך", calculator: "מחשבון", video: "מיקרו-שיעור" };
const EXAMPLES = ["אני בת 16 ורוצה לפתוח חשבון בנק", "למה הורידו לי כסף מהמשכורת?", "איך ממלאים טופס 101?", "מה זה מע״מ?"];

export function SearchBox({ size = "sm", placeholder = "מה היית רוצה לדעת על כסף?" }: { size?: "sm" | "lg"; placeholder?: string }) {
  const [q, setQ] = useState(""); const [open, setOpen] = useState(false); const [active, setActive] = useState(0);
  const router = useRouter(); const box = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => search(q), [q]);
  const top = hits[0];

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDown); return () => document.removeEventListener("mousedown", onDown);
  }, []);
  const go = (href: string) => { setOpen(false); setQ(""); router.push(href); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && hits[active]) go(hits[active].href);
  };
  const lg = size === "lg";
  return (
    <div ref={box} className="relative z-30 w-full">
      <div className={`flex items-center gap-3 rounded-full border border-hair bg-white shadow-[0_1px_2px_rgba(31,33,37,.04)] transition focus-within:border-graphite ${lg ? "px-6 py-4 shadow-[0_12px_32px_-16px_rgba(31,33,37,.2)]" : "px-4 py-2"}`}>
        <SearchIcon className={`shrink-0 text-mute ${lg ? "h-6 w-6" : "h-5 w-5"}`} />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }} onFocus={() => setOpen(true)} onKeyDown={onKey} placeholder={placeholder} aria-label="חיפוש" role="combobox" aria-expanded={open && !!q} aria-controls="search-results" autoComplete="off"
          className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-mute ${lg ? "text-lg" : "text-sm"}`} />
        {q && <button type="button" onClick={() => { setQ(""); setOpen(false); }} aria-label="ניקוי החיפוש" className="shrink-0 rounded-full p-1 text-mute hover:bg-cream hover:text-graphite"><CloseIcon className="h-4 w-4" /></button>}
      </div>
      {open && (
        <div id="search-results" role="listbox" className={`absolute top-full z-[60] mt-2 max-h-[65vh] overflow-y-auto overscroll-contain rounded-3xl border border-hair bg-white text-start shadow-[0_24px_50px_-20px_rgba(31,33,37,.35)] ${lg ? "inset-x-0" : "inset-x-0 md:inset-x-auto md:end-0 md:w-[26rem]"}`}>
          {!q.trim() ? (
            <div className="p-4"><p className="mb-2 px-2 text-xs text-mute">אפשר לשאול בשפה רגילה, למשל:</p>
              {EXAMPLES.map((e) => <button key={e} type="button" onClick={() => { setQ(e); setActive(0); }} className="block w-full rounded-xl px-3 py-2.5 text-start text-sm text-ink-2 hover:bg-canvas">{e}</button>)}</div>
          ) : hits.length === 0 ? (
            <p className="p-5 text-sm text-mute">לא מצאנו תשובה מדויקת. נסו מילים אחרות, למשל ״בנק״, ״משכורת״, ״חיסכון״ או ״מבצע״.</p>
          ) : (
            <>
              {top.quick && <div className="border-b border-hair bg-cream/60 p-5"><p className="mb-1 text-xs text-mute">תשובה קצרה</p><p className="text-[15px] leading-relaxed">{top.quick}</p><Link href={top.href} onClick={() => { setOpen(false); setQ(""); }} className="mt-2 inline-block text-sm font-medium underline underline-offset-4">להעמקה: {top.title}</Link></div>}
              <ul>{hits.map((h, i) => (
                <li key={h.id} role="option" aria-selected={i === active}>
                  <Link href={h.href} onClick={() => { setOpen(false); setQ(""); }} onMouseEnter={() => setActive(i)} className={`flex items-center justify-between gap-3 px-5 py-3.5 ${i === active ? "bg-canvas" : ""}`}>
                    <span className="text-[15px]">{h.title}</span><span className="shrink-0 rounded-full border border-hair px-2.5 py-0.5 text-xs text-mute">{KIND[h.kind]}</span>
                  </Link>
                </li>))}</ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
