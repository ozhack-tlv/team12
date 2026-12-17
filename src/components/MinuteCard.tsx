"use client";
import { MiniVideo } from "./learn/MiniVideo";
import { refreshConcepts } from "@/lib/learn/game";
import { nextLesson } from "@/lib/learn/catalog";
import type { State } from "@/lib/learn/store";
import { VIDEOS, type Video } from "@/lib/learn/videos";

/** Picks the most relevant unwatched video: next lesson, then topics to refresh. Never an endless feed. */
export function pickVideo(s: State, now: number): Video {
  const nl = nextLesson(s)?.id;
  const weak = new Set(refreshConcepts(s, now));
  const fresh = VIDEOS.filter((v) => !s.watched[v.id]);
  const pool = fresh.length ? fresh : VIDEOS;
  const score = (v: Video) => (v.lesson === nl ? 10 : 0) + v.concepts.filter((c) => weak.has(c)).length * 4;
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}
export function MinuteCard({ video }: { video: Video }) { return <MiniVideo key={video.id} video={video} />; }
