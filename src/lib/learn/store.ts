"use client";
import { useSyncExternalStore } from "react";
import type { PlanData } from "./plans";
import { getQuestion, lessonsOf, LESSONS } from "./catalog";
import { addXp, localDate, logDay, type Toast } from "./game";

// All learning state lives in localStorage. Nothing identifying is stored: no names, IDs or bank details.
export type ConceptState = { box: number; due: number; wrong: number; seen: number; last: number; lastQ?: string };
export type State = {
  done: Record<string, number>;
  answered: Record<string, { ok: boolean; at: number }>;
  concepts: Record<string, ConceptState>;
  steps: Record<string, number[]>;
  profile: { name?: string };
  xp: number;
  awards: Record<string, number>;   // one-time rewards, keyed so the same action never pays twice
  days: Record<string, number>;     // local date -> number of meaningful learning activities
  best: number;
  watched: Record<string, number>;
  plans: PlanData[];
  mistakes: Record<string, number>;
  last?: string;
  openTracks: Record<string, boolean>;
  challenges: { date: string; score: number; total: number }[];
};
export const EMPTY_STATE: State = { done: {}, answered: {}, concepts: {}, steps: {}, profile: {}, openTracks: {}, challenges: [], xp: 0, awards: {}, days: {}, best: 0, watched: {}, plans: [], mistakes: {} };

const GUEST_KEY = "b18:v2";
const PROFILES_KEY = "b18:profiles";
const DAY = 86_400_000;
const INTERVALS_DAYS = [0, 1, 2, 4, 8, 16, 30];

// ---- local profiles: a name per learner, each with its own saved state. Not an account system: no passwords, nothing leaves the browser. ----
export type Profile = { id: string; name: string };
export type Profiles = { list: Profile[]; active: string | null };
const NO_PROFILES: Profiles = { list: [], active: null };
let pCache: { raw: string | null; val: Profiles } = { raw: null, val: NO_PROFILES };
function readProfiles(): Profiles {
  if (typeof window === "undefined") return NO_PROFILES;
  const raw = localStorage.getItem(PROFILES_KEY);
  if (raw === pCache.raw) return pCache.val;
  let val = NO_PROFILES;
  try { if (raw) { const p = JSON.parse(raw); if (Array.isArray(p.list)) val = { list: p.list.filter((x: Profile) => x && x.id && x.name), active: p.active ?? null }; } } catch {}
  if (val.active && !val.list.some((x) => x.id === val.active)) val = { ...val, active: null };
  pCache = { raw, val };
  return val;
}
function writeProfiles(p: Profiles) { const raw = JSON.stringify(p); try { localStorage.setItem(PROFILES_KEY, raw); } catch {} pCache = { raw, val: p }; }
const keyFor = (id: string | null) => (id ? `${GUEST_KEY}:p:${id}` : GUEST_KEY);
const currentKey = () => keyFor(readProfiles().active);

let cache: { key: string; raw: string | null; state: State } = { key: GUEST_KEY, raw: null, state: EMPTY_STATE };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): State {
  if (typeof window === "undefined") return EMPTY_STATE;
  const key = currentKey();
  const raw = localStorage.getItem(key);
  if (key === cache.key && raw === cache.raw) return cache.state;
  let state = EMPTY_STATE;
  try { if (raw) { const p = JSON.parse(raw); state = { ...EMPTY_STATE, ...p, profile: { name: p.profile?.name } }; for (const k of ["ach", "diag", "life", "frozen", "freezes", "xpSpent"]) delete (state as Record<string, unknown>)[k]; } } catch {}
  cache = { key, raw, state };
  return state;
}
function write(next: State) {
  const key = currentKey(); const raw = JSON.stringify(next);
  try { localStorage.setItem(key, raw); } catch {}
  cache = { key, raw, state: next };
  emit();
}
export function update(fn: (s: State) => State) { write(fn(read())); }
export function resetAll() { try { localStorage.removeItem(currentKey()); } catch {} cache = { key: currentKey(), raw: null, state: EMPTY_STATE }; emit(); }

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key?.startsWith(GUEST_KEY) || e.key === PROFILES_KEY) cb(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}
export function useProfiles(): Profiles & { ready: boolean } {
  const p = useSyncExternalStore(subscribe, readProfiles, () => NO_PROFILES);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  return { ...p, ready };
}
const norm = (n: string) => n.trim().replace(/\s+/g, " ").slice(0, 20);
const hasProgress = (s: State) => s.xp > 0 || Object.keys(s.done).length > 0 || s.plans.length > 0 || Object.keys(s.days).length > 0;
/** Does the no-profile (guest) state hold progress that could be moved into a new profile? */
export const guestHasProgress = () => { try { const raw = localStorage.getItem(GUEST_KEY); if (!raw) return false; const p = JSON.parse(raw); return hasProgress({ ...EMPTY_STATE, ...p }); } catch { return false; } };
/** Signs in by name: an existing profile with that name is opened, otherwise a new one is created. Returns what happened. */
export function signIn(rawName: string, adoptGuest = false): { ok: boolean; created?: boolean; error?: string } {
  const name = norm(rawName);
  if (name.length < 2) return { ok: false, error: "שם המשתמש צריך להכיל לפחות 2 תווים" };
  const ps = readProfiles(); const found = ps.list.find((x) => x.name.toLowerCase() === name.toLowerCase());
  if (found) { writeProfiles({ ...ps, active: found.id }); emit(); return { ok: true, created: false }; }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let base: State = { ...EMPTY_STATE, profile: { name } };
  if (adoptGuest) { try { const g = JSON.parse(localStorage.getItem(GUEST_KEY) ?? "null"); if (g) base = { ...EMPTY_STATE, ...g, profile: { name } }; } catch {} }
  try { localStorage.setItem(keyFor(id), JSON.stringify(base)); } catch {}
  writeProfiles({ list: [...ps.list, { id, name }], active: id }); emit();
  return { ok: true, created: true };
}
export function switchProfile(id: string | null) { const ps = readProfiles(); if (id === null || ps.list.some((x) => x.id === id)) { writeProfiles({ ...ps, active: id }); emit(); } }
export function deleteProfile(id: string) {
  const ps = readProfiles(); try { localStorage.removeItem(keyFor(id)); } catch {}
  writeProfiles({ list: ps.list.filter((x) => x.id !== id), active: ps.active === id ? null : ps.active }); emit();
}

/** `ready` is false during SSR/first paint so UI can avoid flashing "new user" content. */
export function useLearn(): State & { ready: boolean } {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY_STATE);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  return { ...state, ready };
}

const toastListeners = new Set<(t: Toast[]) => void>();
export const onToasts = (cb: (t: Toast[]) => void) => { toastListeners.add(cb); return () => { toastListeners.delete(cb); }; };
/** Applies a game-aware change: reward helpers push toasts. */
function act(fn: (s: State, out: Toast[]) => State) {
  const prev = read(); const out: Toast[] = [];
  const next = fn(prev, out);
  if (next !== prev) write(next);
  if (out.length) toastListeners.forEach((l) => l(out));
}

/** Records an answer and schedules the concept for review (spaced repetition). XP only for hard questions and genuine reviews. */
export function recordAnswer(q: { id: string; concept: string }, ok: boolean) {
  act((s, out) => {
    const now = Date.now();
    const prev = s.concepts[q.concept];
    const c = prev ?? { box: 0, due: now, wrong: 0, seen: 0, last: now };
    const box = ok ? Math.min(c.box + 1, 6) : 0;
    const concept: ConceptState = { box, seen: c.seen + 1, wrong: c.wrong + (ok ? 0 : 1), last: now, lastQ: q.id, due: now + INTERVALS_DAYS[Math.max(box, ok ? 1 : 0)] * DAY };
    let n: State = { ...s, answered: { ...s.answered, [q.id]: { ok, at: now } }, concepts: { ...s.concepts, [q.concept]: concept }, mistakes: ok ? s.mistakes : { ...s.mistakes, [q.id]: (s.mistakes[q.id] ?? 0) + 1 } };
    n = logDay(n, out);
    if (ok) {
      if (getQuestion(q.id)?.challengeOnly) n = addXp(n, `q:${q.id}`, 10, "שאלה מתקדמת", out);
      if (prev && prev.box >= 1 && now - prev.last >= DAY) {
        n = addXp(n, `rev:${q.concept}:${localDate(now)}`, 10, "חזרה על מושג מהעבר", out);
        if (now - prev.last >= 14 * DAY && !n.awards["memwin"]) n = { ...n, awards: { ...n.awards, memwin: now } };
      }
    }
    return n;
  });
}
export const markDone = (lessonId: string) => act((s, out) => {
  if (s.done[lessonId]) return s;
  let n: State = { ...s, done: { ...s.done, [lessonId]: Date.now() } };
  n = addXp(n, `lesson:${lessonId}`, 20, "השלמת שיעור", out);
  const track = LESSONS.find((l) => l.id === lessonId)?.track;
  if (track && lessonsOf(track).every((l) => n.done[l.id])) n = addXp(n, `track:${track}`, 100, "השלמת מסלול", out);
  return logDay(n, out);
});
export const logChallenge = (score: number, total: number) => act((s, out) => {
  const d = localDate();
  const before = s.challenges.filter((c) => c.total > 0);
  let n: State = { ...s, challenges: [...s.challenges, { date: d, score, total }] };
  n = addXp(n, `ch:${d}`, 15, "אתגר יומי", out);
  if (total >= 3 && score === total) n = addXp(n, `chperfect:${d}`, 10, "הבנה מעמיקה", out);
  if (before.length >= 2 && score / total > before.reduce((a, c) => a + c.score / c.total, 0) / before.length) n = addXp(n, `chimp:${d}`, 5, "שיפור אישי", out);
  return logDay(n, out);
});
/** The intro challenge (no history yet): shows as completed today and counts as a learning day, but pays no XP. */
export const logIntro = (score: number, total: number) => act((s, out) => logDay({ ...s, challenges: [...s.challenges, { date: localDate(), score, total }] }, out));
/** First real use of an interactive simulator/calculator. */
export const markSim = (id: string) => act((s, out) => logDay(addXp(s, `sim:${id}`, 25, "סימולציה לימודית", out), out));
/** A practice answer outside lessons (e.g. the question at the end of a mini-video). Counts as a learning day, no XP. */
export const logPractice = () => act((s, out) => logDay(s, out));
export const markWatched = (id: string) => update((s) => (s.watched[id] ? s : { ...s, watched: { ...s.watched, [id]: Date.now() } }));
export const setName = (name: string) => update((s) => ({ ...s, profile: { ...s.profile, name: name.slice(0, 20) } }));
export const setLast = (lessonId: string) => update((s) => (s.last === lessonId ? s : { ...s, last: lessonId }));
export const toggleStep = (id: string, i: number) => update((s) => { const cur = s.steps[id] ?? []; return { ...s, steps: { ...s.steps, [id]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] } }; });
export const today = () => localDate();
export const setTrackOpen = (id: string, open: boolean) => update((s) => ({ ...s, openTracks: { ...s.openTracks, [id]: open } }));

// ---- personal plans (stored on this device only) ----
export const savePlan = (p: PlanData) => update((s) => ({ ...s, plans: s.plans.some((x) => x.id === p.id) ? s.plans.map((x) => (x.id === p.id ? { ...x, ...p } : x)) : [...s.plans, p] }));
export const deletePlan = (id: string) => update((s) => ({ ...s, plans: s.plans.filter((x) => x.id !== id) }));
/** Adds to (or sets) the saved amount and records the change in the plan's history. Never awards XP: money is not a game. */
export const updatePlanSaved = (id: string, value: number, mode: "add" | "set") => update((s) => ({ ...s, plans: s.plans.map((x) => {
  if (x.id !== id) return x;
  const total = Math.max(0, mode === "add" ? x.saved + value : value); const amount = total - x.saved;
  if (!amount) return x;
  return { ...x, saved: total, history: [...(x.history ?? []), { at: Date.now(), amount, total }] };
}) }));
export const togglePlanStep = (id: string, step: string) => update((s) => ({ ...s, plans: s.plans.map((x) => { if (x.id !== id) return x; const st = { ...x.steps }; if (st[step]) delete st[step]; else st[step] = 1; return { ...x, steps: st }; }) }));
/** Correctly re-answering a past mistake: reviewed once, small XP, removed from the list. */
export const fixMistake = (q: { id: string; concept: string }) => { recordAnswer(q, true); act((s, out) => addXp(s, `fix:${q.id}`, 5, "תיקון טעות", out)); };
export const mistakeQueue = (s: State) => Object.keys(s.mistakes).filter((id) => !(s.awards[`fix:${id}`] && s.answered[id]?.ok));
