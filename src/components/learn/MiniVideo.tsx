"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { logPractice, markWatched, useLearn } from "@/lib/learn/store";
import { getLesson } from "@/lib/learn/catalog";
import { videoSeconds, type Scene, type Tone, type Video, type Visual } from "@/lib/learn/videos";

const BG: Record<Tone, string> = { sage: "bg-sage", clay: "bg-clay", gold: "bg-gold", sky: "bg-sky" };
const STROKE: Record<Tone, string> = { sage: "#5f8a76", clay: "#c2724f", gold: "#b89553", sky: "#5b7fa6" };

function VisualView({ v }: { v: Visual }) {
  if (v.v === "stat") return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="scene-in text-4xl font-semibold tracking-tight sm:text-5xl">{v.big}</div>
      {v.small && <div className="scene-in mt-2 text-sm text-mute" style={{ animationDelay: ".25s" }}>{v.small}</div>}
    </div>
  );
  if (v.v === "bars") {
    const max = Math.max(...v.items.map((i) => i.value), 1);
    return (
      <div className="flex h-full items-end justify-center gap-5 px-2 pb-1 pt-5">
        {v.items.map((it, i) => (
          <div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end text-center">
            <div className="scene-in mb-1 text-sm font-semibold tabular-nums" style={{ animationDelay: `${0.5 + i * 0.15}s` }}>{it.show ?? it.value.toLocaleString("he-IL")}</div>
            <div className={`grow-y w-full max-w-16 rounded-t-xl ${BG[it.tone ?? "sage"]}`} style={{ height: `${Math.max(6, (it.value / max) * 72)}%`, animationDelay: `${i * 0.15}s` }} />
            <div className="mt-2 min-h-8 text-xs leading-tight text-ink-2">{it.label}</div>
          </div>
        ))}
      </div>
    );
  }
  if (v.v === "line") {
    const W = 300, H = 120; const all = v.series.flatMap((s) => s.pts); const max = Math.max(...all, 1); const min = Math.min(...all, 0);
    const n = Math.max(...v.series.map((s) => s.pts.length));
    const pt = (i: number, val: number) => `${(i / Math.max(1, n - 1)) * W},${H - 4 - ((val - min) / Math.max(1, max - min)) * (H - 10)}`;
    return (
      <div className="flex h-full flex-col justify-center">
        <div dir="ltr"><svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full" role="img" aria-label="גרף">
          {v.series.map((s) => <polyline key={s.label} className="draw" style={{ ["--len" as string]: 700 }} fill="none" stroke={STROKE[s.tone]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={s.pts.map((val, i) => pt(i, val)).join(" ")} />)}
        </svg></div>
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ink-2">{v.series.map((s) => <span key={s.label}><span className={`me-1.5 inline-block h-2 w-2 rounded-full ${BG[s.tone]}`} />{s.label}</span>)}</div>
      </div>
    );
  }
  if (v.v === "flow") return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5">
      {v.nodes.map((n, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="scene-in rounded-2xl border border-hair bg-white px-5 py-2.5 text-center text-sm font-medium" style={{ animationDelay: `${i * 0.35}s` }}>{n}</div>
          {i < v.nodes.length - 1 && <span aria-hidden className="scene-in text-mute" style={{ animationDelay: `${i * 0.35 + 0.2}s` }}>↓</span>}
        </div>
      ))}
    </div>
  );
  return (
    <div className="grid h-full grid-cols-2 items-center gap-3">
      {[v.left, v.right].map((c, i) => (
        <div key={i} className="scene-in rounded-2xl border border-hair bg-white p-3 text-center" style={{ animationDelay: `${i * 0.3}s` }}>
          <div className="mb-1.5 text-sm font-semibold">{c.title}</div>
          {c.lines.map((l) => <div key={l} className="text-xs leading-snug text-ink-2">{l}</div>)}
        </div>
      ))}
    </div>
  );
}

function useHebrewVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") return;
    const pick = () => setVoice(speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("he")) ?? null);
    pick(); speechSynthesis.addEventListener?.("voiceschanged", pick);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", pick);
  }, []);
  return voice;
}

/** Player: scenes advance on a timer with large Hebrew captions (works with no sound). Optional narration only if the device has a Hebrew voice. */
export function MiniVideo({ video, defaultOpen = false }: { video: Video; defaultOpen?: boolean }) {
  const s = useLearn();
  const [started, setStarted] = useState(defaultOpen);
  const [i, setI] = useState(0); const [playing, setPlaying] = useState(defaultOpen);
  const [t, setT] = useState(0);
  const [narrate, setNarrate] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const voice = useHebrewVoice();
  const done = i >= video.scenes.length;
  const scene: Scene | undefined = video.scenes[Math.min(i, video.scenes.length - 1)];
  const total = videoSeconds(video);

  const speak = useCallback((text: string) => {
    if (!narrate || !voice) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = 1; speechSynthesis.speak(u);
  }, [narrate, voice]);

  useEffect(() => { if (started && playing && !done && scene) speak(scene.caption); }, [i, started, playing, done]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!narrate && typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }, [narrate]);
  useEffect(() => () => { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }, []);

  useEffect(() => {
    if (!playing || done) return;
    const id = setInterval(() => setT((x) => x + 100), 100);
    return () => clearInterval(id);
  }, [playing, done]);
  useEffect(() => {
    if (!scene || done) return;
    if (t >= scene.sec * 1000) { setT(0); setI((x) => x + 1); }
  }, [t, scene, done]);
  useEffect(() => { if (done) { setPlaying(false); markWatched(video.id); } }, [done, video.id]);

  const go = (n: number) => { setI(Math.max(0, Math.min(video.scenes.length, n))); setT(0); };
  const lesson = getLesson(video.lesson);
  const watched = s.ready && !!s.watched[video.id];
  const onPick = (k: number) => { if (picked !== null) return; setPicked(k); logPractice(); };

  return (
    <section className="overflow-hidden rounded-3xl border border-hair bg-white/80" aria-label={`דקה של כסף: ${video.title}`} id={`v-${video.id}`}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4 text-xs text-mute">
        <span className="font-medium text-graphite">דקה של כסף</span>
        <span>{total} שניות{watched ? " · נצפה" : ""}{video.example ? " · מספרים להמחשה" : ""}</span>
      </div>
      <h3 className="px-5 pb-3 pt-1 text-[17px] font-semibold leading-snug">{video.title}</h3>

      {!started ? (
        <button type="button" onClick={() => { setStarted(true); setPlaying(true); }} className="group relative block h-56 w-full bg-cream text-start" aria-label={`הפעלה: ${video.title}`}>
          <div className="absolute inset-0 p-4 opacity-60"><VisualView v={video.scenes[0].visual} /></div>
          <span className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-cream px-5 pb-4 pt-10"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-graphite text-canvas transition group-hover:scale-105"><svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-[-1px]" fill="currentColor" aria-hidden><path d="M8 5.5v13l11-6.5z" /></svg></span><span className="text-sm font-medium">לצפייה</span></span>
        </button>
      ) : (
        <div>
          <div className="flex gap-1 px-5" role="group" aria-label="סצנות">
            {video.scenes.map((sc, k) => (
              <button key={k} type="button" onClick={() => go(k)} aria-label={`סצנה ${k + 1}`} className="h-3 flex-1 py-1">
                <span className="block h-1 overflow-hidden rounded-full bg-sand"><span className="block h-full rounded-full bg-graphite" style={{ width: k < i ? "100%" : k === i && !done ? `${Math.min(100, (t / (sc.sec * 1000)) * 100)}%` : "0%" }} /></span>
              </button>
            ))}
          </div>
          {!done && scene ? (
            <div key={i} className="px-5 pb-4 pt-3">
              <div className="h-48 rounded-2xl bg-canvas p-3"><VisualView v={scene.visual} /></div>
              <p className="scene-in mt-4 min-h-[4.5rem] text-[17px] font-medium leading-snug" aria-live="polite">{scene.caption}</p>
            </div>
          ) : (
            <div className="shake-in px-5 pb-4 pt-4">
              <p className="mb-3 text-sm font-medium">{video.q.prompt}</p>
              <div className="grid gap-2">{video.q.options.map((o, k) => {
                const right = picked !== null && k === video.q.answer; const wrong = picked === k && k !== video.q.answer;
                return <button key={k} type="button" onClick={() => onPick(k)} disabled={picked !== null} className={`rounded-xl border px-4 py-2.5 text-start text-sm transition ${right ? "border-sage bg-[#e8f0eb]" : wrong ? "border-clay bg-[#f7e7e0]" : "border-hair bg-white enabled:hover:border-graphite"}`}>{o}</button>;
              })}</div>
              {picked !== null && <p className="shake-in mt-3 text-sm leading-relaxed text-ink-2">{video.q.explain}</p>}
              {video.sources.length > 0 && <p className="mt-3 text-xs text-mute">מקורות לעיון: {video.sources.map((sr, k) => <span key={sr.url}>{k > 0 && " · "}<a href={sr.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{sr.publisher}</a></span>)}. הקישורים לדפי הבית של הגופים.</p>}
              {lesson && <Link href={`/learn/${lesson.id}`} className="mt-3 inline-block text-sm underline underline-offset-4">לשיעור המלא: {lesson.title}</Link>}
            </div>
          )}
          <div className="flex items-center gap-1 border-t border-hair px-3 py-2 text-sm">
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="סצנה קודמת" className="rounded-full px-3 py-1.5 text-mute enabled:hover:text-graphite disabled:opacity-30">→</button>
            {!done ? <button type="button" onClick={() => setPlaying((p) => !p)} className="rounded-full bg-graphite px-4 py-1.5 text-canvas">{playing ? "השהיה" : "המשך"}</button> : <button type="button" onClick={() => { setPicked(null); go(0); setPlaying(true); }} className="rounded-full bg-graphite px-4 py-1.5 text-canvas">צפייה חוזרת</button>}
            <button type="button" onClick={() => go(i + 1)} disabled={done} aria-label="סצנה הבאה" className="rounded-full px-3 py-1.5 text-mute enabled:hover:text-graphite disabled:opacity-30">←</button>
            {voice && <label className="ms-auto flex cursor-pointer items-center gap-1.5 text-xs text-mute"><input type="checkbox" checked={narrate} onChange={(e) => setNarrate(e.target.checked)} className="accent-graphite" />קריינות</label>}
          </div>
        </div>
      )}
    </section>
  );
}
