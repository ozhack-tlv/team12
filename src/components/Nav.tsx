"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";
import { BoltIcon, FlameIcon, SearchIcon } from "./Icons";
import { AnimatedNumber } from "./AnimatedNumber";
import { ProfileButton } from "./ProfileMenu";
import { activeToday, streakOf } from "@/lib/learn/game";
import { useLearn } from "@/lib/learn/store";

const LINKS = [{ href: "/", label: "בית" }, { href: "/learn", label: "למידה" }, { href: "/me", label: "האזור שלי" }];

export function Nav() {
  const path = usePathname();
  const s = useLearn();
  const streak = s.ready ? streakOf(s) : 0; const lit = s.ready && activeToday(s);
  const [searchOpen, setSearchOpen] = useState(false);
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <header className="sticky top-0 z-40 border-b border-hair/80 bg-canvas/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-1.5 px-3 sm:gap-4 sm:px-5">
        <Link href="/" aria-label="Before18 – דף הבית" className="max-sm:[&_span_span]:hidden"><Logo /></Link>
        <nav aria-label="ניווט ראשי" className="flex items-center gap-1">
          {LINKS.map((l) => <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined} className={`whitespace-nowrap rounded-full px-1.5 py-2 text-[13px] transition sm:px-4 sm:text-sm ${active(l.href) ? "bg-cream text-graphite" : "text-mute hover:text-graphite"}`}>{l.label}</Link>)}
        </nav>
        <div className="ms-auto hidden w-72 md:block"><SearchBox /></div>
        <div role="status" aria-label={`רצף ${streak} ימים, ${s.ready ? s.xp : 0} נקודות ניסיון`} className="ms-auto flex items-center gap-1.5 rounded-full border sm:gap-2.5 border-hair bg-white/70 px-2 py-1.5 text-sm sm:px-3 md:ms-0">
          <span className="flex items-center gap-1"><FlameIcon className={`h-4 w-4 ${lit ? "text-clay" : "text-stone"}`} /><AnimatedNumber value={streak} /></span>
          <span className="flex items-center gap-1"><BoltIcon className="h-4 w-4 text-gold" /><AnimatedNumber value={s.ready ? s.xp : 0} /></span>
        </div>
        <ProfileButton />
        <button className="rounded-full p-1.5 md:hidden" onClick={() => setSearchOpen((o) => !o)} aria-label="חיפוש" aria-expanded={searchOpen}><SearchIcon className="h-5 w-5" /></button>
      </div>
      {searchOpen && <div className="fade-up border-t border-hair px-5 py-3 md:hidden"><SearchBox /></div>}
    </header>
  );
}
