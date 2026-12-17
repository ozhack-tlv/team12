export function DemoBadge({ children = "נתוני הדגמה" }: { children?: React.ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-gold/40 bg-[#f6efdf] px-2.5 py-0.5 text-xs text-[#7a6128]">{children}</span>;
}
