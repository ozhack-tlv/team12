import type { Scenario } from "./finance";

export type Card = {
  name: string; what: string; why: string; how: string; assets: string;
  risk: "נמוך" | "בינוני" | "גבוה"; pros: string[]; cons: string[];
  liquidity: string; feesTax: string; outcomes: string; ageRules: string;
};
export type Source = { n: number; title: string; url: string; publisher: string; date?: string };
export type Block =
  | { t: "sim"; title: string; initial: number; monthly: number; years: number; scenarios: Scenario[]; inflation?: number }
  | { t: "cards"; items: Card[] }
  | { t: "table"; title: string; columns: string[]; rows: string[][] }
  | { t: "lessons"; ids: string[] }
  | { t: "video"; id: string }
  | { t: "choices"; question: string; options: string[] }
  | { t: "sources"; items: Source[] };

export type Learner = {
  overallPct: number; tracks: { title: string; pct: number }[];
  doneLessons: string[];
  concepts: { name: string; box: number; wrong: number; seen: number }[];
  accuracyPct?: number; challenges?: { count: number; avgPct: number };
  facts?: Record<string, string>;
  name?: string; goals?: string[]; xp?: number; streak?: number; bestStreak?: number;
  mastered?: string[]; toRefresh?: string[]; watchedVideos?: string[];
};

export type StreamEvent =
  | { t: "status"; text: string }
  | { t: "block"; block: Block }
  | { t: "text"; text: string }
  | { t: "remember"; key: string; value: string }
  | { t: "error"; message: string; code?: "no_key" | "failed" }
  | { t: "done" };

export type ChatMsg = { role: "user" | "assistant"; text: string; blocks?: Block[] };
