import Link from "next/link";
export function AskAI({ lesson, q, className = "" }: { lesson?: string; q?: string; className?: string }) {
  const href = lesson ? `/assistant?lesson=${encodeURIComponent(lesson)}` : q ? `/assistant?q=${encodeURIComponent(q)}` : "/assistant";
  return (
    <Link href={href} className={`flex items-center justify-between gap-3 rounded-3xl border border-hair bg-cream/60 p-5 transition hover:border-graphite ${className}`}>
      <div><div className="font-semibold">שאלו את Before AI</div><div className="text-sm text-mute">מלווה שמכיר את ההתקדמות שלכם (אם תרצו), בודק מקורות ובונה סימולציות.</div></div>
      <span aria-hidden className="text-xl">←</span>
    </Link>
  );
}
