import type { GoalType } from "@/lib/learn/plans";

// Minimal line icons, one per goal type. Same stroke style as the rest of the site.
const P: Record<GoalType, React.ReactNode> = {
  trip: <><path d="M3 13.5 21 5l-6.5 15-3-6.5L3 13.5Z" /><path d="m11.5 13.5 4-4" /></>,
  device: <><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></>,
  study: <><path d="m3 9 9-4.5L21 9l-9 4.5L3 9Z" /><path d="M7 11.5V16c0 1.2 2.2 2.5 5 2.5s5-1.3 5-2.5v-4.5" /></>,
  bank: <><path d="M3 9.5 12 4l9 5.5" /><path d="M5 10v7M10 10v7M14 10v7M19 10v7M3 20h18" /></>,
  job: <><rect x="3" y="7.5" width="18" height="12" rx="2.5" /><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3 12.5h18" /></>,
  payslip: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
  invest: <><path d="m3 17 5.5-5.5 3.5 3.5L21 6" /><path d="M15 6h6v6" /></>,
  budget: <><circle cx="12" cy="12" r="9" /><path d="M12 3v9l6.4 6.4" /></>,
  emergency: <><path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6L12 3Z" /><path d="M12 9v5M12 16.5v.01" /></>,
  custom: <><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" /></>,
};
export function GoalIcon({ type, className = "h-5 w-5" }: { type: GoalType; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>{P[type]}</svg>;
}
