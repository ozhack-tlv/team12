export type TrackId = "basics" | "smart" | "grow";
export type Track = { id: TrackId; title: string; subtitle: string };

export type WidgetId =
  | "inflation" | "wage" | "budget" | "goal" | "unitprice" | "subs" | "compound" | "loan" | "invest"
  | "payslip" | "payslipError" | "form101" | "banks";

export type Question = {
  id: string; concept: string; prompt: string; options: string[]; answer: number; explain: string;
  /** Only used by the daily challenge, as a fresh angle on the same concept. */
  challengeOnly?: boolean;
};

export type Block =
  | { t: "p"; text: string }
  | { t: "more"; title: string; text: string }
  | { t: "source"; label: string; url: string; note?: string }
  | { t: "decision"; prompt: string; options: { text: string; result: string; good?: boolean }[] }
  | { t: "classify"; prompt: string; options: string[]; items: { text: string; answer: number; why: string }[] }
  | { t: "steps"; id: string; title: string; items: { text: string; detail?: string }[] }
  | { t: "related"; ids: string[] }
  | { t: "widget"; id: WidgetId };

export type Lesson = {
  id: string; track: TrackId; title: string; minutes: number; kind: "lesson" | "guide";
  hook: string;               // opens with a situation from the user's life
  blocks: Block[];
  questions: Question[];      // the first two (non challengeOnly) are the inline check
  concepts: string[];
  keywords: string[];         // search synonyms, incl. natural phrasings
  quick?: string;             // short, verified answer shown in search results
  tags?: string[];            // personalization: "work" | "bank" | "save" | "invest" | "shop"
};

export type Interest = "work" | "bank" | "save" | "invest" | "shop";
