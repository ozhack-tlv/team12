import { LESSONS, TRACKS, trackProgress, overallProgress } from "@/lib/learn/catalog";
import { CONCEPT_NAMES } from "@/lib/learn/concepts";
import { masteredConcepts, refreshConcepts, streakOf } from "@/lib/learn/game";
import { GOALS } from "@/lib/learn/plans";
import type { State } from "@/lib/learn/store";
import type { Learner } from "./types";

/** Summary of what the learner chose to share. Contains no identifying details. */
export function buildLearner(s: State, facts: Record<string, string>): Learner {
  const answers = Object.values(s.answered);
  const ch = s.challenges;
  return {
    overallPct: overallProgress(s).pct,
    tracks: TRACKS.map((t) => ({ title: t.title, pct: trackProgress(s, t.id).pct })),
    doneLessons: LESSONS.filter((l) => s.done[l.id]).map((l) => `${l.id}: ${l.title}`),
    concepts: Object.entries(s.concepts).map(([id, c]) => ({ name: CONCEPT_NAMES[id] ?? id, box: c.box, wrong: c.wrong, seen: c.seen })),
    accuracyPct: answers.length ? Math.round((answers.filter((a) => a.ok).length / answers.length) * 100) : undefined,
    challenges: ch.length ? { count: ch.length, avgPct: Math.round((ch.reduce((a, c) => a + c.score / Math.max(1, c.total), 0) / ch.length) * 100) } : undefined,
    facts: Object.keys(facts).length ? facts : undefined,
    name: s.profile.name || undefined,
    goals: s.plans.length ? s.plans.map((p) => `${GOALS[p.type].label}${p.answers.what ? `: ${p.answers.what}` : ""}`) : undefined,
    xp: s.xp, streak: streakOf(s), bestStreak: s.best,
    mastered: masteredConcepts(s).map((c) => CONCEPT_NAMES[c] ?? c),
    toRefresh: refreshConcepts(s).map((c) => CONCEPT_NAMES[c] ?? c),
    watchedVideos: Object.keys(s.watched),
  };
}
