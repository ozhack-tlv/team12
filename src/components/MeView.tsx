"use client";
import { useState } from "react";
import { resetAll, setName, useLearn, useProfiles } from "@/lib/learn/store";
import { ProfileButton } from "./ProfileMenu";
import { MistakesCard } from "./MistakesSheet";
import { PlansSection } from "./PlansSection";

export function MeView() {
  const s = useLearn();
  const name = s.profile.name ?? "";
  const [reset, setReset] = useState(false);
  const ps = useProfiles(); const active = ps.ready && !!ps.active;
  return (
    <main className="mx-auto max-w-2xl px-5 pb-6 pt-8 sm:pt-10">
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-graphite text-xl font-semibold text-canvas">{(name.trim()[0] ?? "B").toUpperCase()}</div>
        <div className="min-w-0 flex-1 basis-40">
          {active ? <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{name}</h1> : <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="כינוי (לא חובה)" aria-label="כינוי" className="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-stone sm:text-3xl" />}
          <p className="text-sm text-mute">{active ? "האזור האישי שלך" : "האזור האישי שלך (ללא פרופיל)"}</p>
        </div>
        <ProfileButton labelled />
      </div>

      <div className="space-y-6">
        <PlansSection />
        <MistakesCard />
        <p className="text-xs text-mute">ההתקדמות נשמרת רק בדפדפן הזה. {!reset ? <button type="button" onClick={() => setReset(true)} className="underline underline-offset-4">מחיקת ההתקדמות</button> : <>למחוק הכול (נקודות, רצף ותוכניות)? <button type="button" onClick={() => resetAll()} className="font-medium text-clay underline underline-offset-4">כן, למחוק</button> · <button type="button" onClick={() => setReset(false)} className="underline underline-offset-4">ביטול</button></>}</p>
      </div>
    </main>
  );
}
