// Placeholder mark – replace with the official logo file in /public when available.
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5" dir="ltr">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#1f2125" />
        <path d="M9 21.5c0-5 3-9 7-9s7 4 7 9" stroke="#faf8f4" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="9" r="1.8" fill="#b89553" />
      </svg>
      <span className="text-[17px] font-semibold tracking-tight">Before<span className="text-gold">18</span></span>
    </span>
  );
}
