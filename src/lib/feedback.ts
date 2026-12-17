"use server";
import { sql, isDbConfigured } from "@/lib/db";

export type FeedbackResult = { ok: boolean; message: string };
const KINDS = ["topic", "bug", "feedback"];

/** Anonymous feedback. Stored through the HTTPS driver, so it works even where port 5432 is blocked. */
export async function sendFeedback(kind: string, message: string, page: string): Promise<FeedbackResult> {
  const text = message.trim();
  if (!KINDS.includes(kind) || text.length < 3 || text.length > 1000) return { ok: false, message: "כתבו כמה מילים (עד 1000 תווים)." };
  if (!isDbConfigured) return { ok: false, message: "השליחה לא זמינה כרגע." };
  try {
    // Same definition as db/002_feedback.sql, so a missing migration never breaks the form.
    await sql`create table if not exists feedback (id bigserial primary key, kind text not null check (kind in ('topic','bug','feedback')), message text not null check (char_length(message) between 3 and 1000), page text, created_at timestamptz not null default now())`;
    await sql`insert into feedback (kind, message, page) values (${kind}, ${text}, ${page.slice(0, 100)})`;
    return { ok: true, message: "תודה! קיבלנו." };
  } catch {
    return { ok: false, message: "לא הצלחנו לשלוח כרגע. נסו שוב מאוחר יותר." };
  }
}
